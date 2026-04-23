// seed-products.ts

import axios from "axios";
import * as cheerio from "cheerio";
import { PrismaClient } from "@prisma/client";
import { Client as MinioClient } from "minio";
import { extname } from "path";
import mime from "mime-types";
import crypto from "crypto";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import type { Browser } from "puppeteer";

puppeteer.use(StealthPlugin());

const prisma = new PrismaClient();
const minio = new MinioClient({
  endPoint: "minio",
  port: 9000,
  useSSL: false,
  accessKey: "minioadmin",
  secretKey: "minioadmin"
});

const publicFileBaseUrl = "http://localhost/files";
const bucket = "product-images";

function getPublicUrl(objectPath: string) {
  return `${publicFileBaseUrl}/${objectPath}`;
}

function fixUrl(url: string): string {
  if (!url) throw new Error("Image URL is empty");
  const trimmed = url.trim();
  if (trimmed.startsWith("//")) return "https:" + trimmed;
  if (!/^https?:\/\//i.test(trimmed)) return "https://" + trimmed;
  return trimmed;
}

async function uploadImageFromUrl(productId: string, imageUrl: string): Promise<string> {
  const fixedUrl = fixUrl(imageUrl);
  const res = await axios.get(fixedUrl, { responseType: "arraybuffer" });
  const ext = extname(fixedUrl).split("?")[0] || ".jpg";
  const filename = `${crypto.randomUUID()}${ext}`;
  const objectName = `${productId}/${filename}`;
  const contentType = mime.lookup(ext) || "image/jpeg";
  const buffer = Buffer.from(res.data);

  await minio.putObject(bucket, objectName, buffer, buffer.length, {
    "Content-Type": contentType
  });
  return getPublicUrl(`${bucket}/${objectName}`);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getDetailImageUrls(detailUrl: string, browser: Browser): Promise<string[]> {
  const page = await browser.newPage();
  try {
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.2592.56"
    );
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(detailUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
    const html = await page.content();
    const $ = cheerio.load(html);
    const urls: string[] = [];

    $(".owl-item img").each((_, img) => {
      if (urls.length >= 5) return;
      const src = $(img).attr("src") || $(img).attr("data-src");
      if (src && src.includes("cdn.tgdd.vn")) {
        const fullSrc = src.startsWith("http") ? src : `https:${src}`;
        urls.push(fullSrc);
      }
    });

    return urls;
  } finally {
    await page.close();
  }
}

async function scrapeProductsForBrandCategory(
  categoryId: string,
  brandId: string,
  url: string,
  browser: Browser
) {
  console.log(`🚀 Scraping: ${url}`);

  const productData = await scrapeProducts(
    { categoryId, baseUrl: url, maxPages: 3, maxProducts: 35, delayMs: 1500 },
    browser,
    brandId
  );

  for (const product of productData) {
    await prisma.product.create({
      data: {
        ...product,
        productImages: { create: product.productImages }
      }
    });
    console.log(`✅ Seeded product: ${product.title}`);
  }
}

async function scrapeProducts(options: any, browser: Browser, brandId: string) {
  const { categoryId, baseUrl, maxPages, maxProducts, delayMs } = options;
  const products: any[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const url = page === 1 ? baseUrl : `${baseUrl}?page=${page}`;
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);
    const items = $(".listproduct .item");

    for (let i = 0; i < items.length && products.length < maxProducts; i++) {
      const el = items[i];
      const title = $(el).find("h3").text().trim();
      const price = parseInt($(el).find("strong.price").text().replace(/[^\d]/g, ""), 10);
      const discount = parseInt($(el).find(".percent").text().replace(/[^\d]/g, "") || "0", 10);
      const detailPath = $(el).find("a.main-contain").attr("href");
      const detailUrl = detailPath?.startsWith("http")
        ? detailPath
        : `https://www.thegioididong.com${detailPath}`;

      if (!title || !price || !detailUrl) continue;

      const productId = crypto.randomUUID();
      const imgUrls = await getDetailImageUrls(detailUrl, browser);
      const uploaded = await Promise.all(
        imgUrls.map((url) => uploadImageFromUrl(productId, url).catch(() => null))
      ).then((urls) => urls.filter(Boolean) as string[]);

      if (uploaded.length === 0) continue;

      products.push({
        id: productId,
        title,
        thumbnail: uploaded[0],
        price,
        discount,
        sku: `SKU-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        description: `Auto scraped: ${title}`,
        stockQuantity: Math.floor(Math.random() * 20 + 10),
        status: "ACTIVE",
        categoryId,
        brandId,
        productImages: uploaded.map((url) => ({ url }))
      });

      console.log(`✅ Scraped: ${title}`);
      await delay(delayMs);
    }

    if (products.length >= maxProducts) break;
  }

  return products;
}

(async function main() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const pairs = [
    {
      categoryId: "8c674d08-7867-4eed-988f-269831fff3f5",
      brandId: "a1f0f424-1111-4f13-bc3d-111111111111",
      url: "https://www.thegioididong.com/laptop-asus"
    },
    {
      categoryId: "8c674d08-7867-4eed-988f-269831fff3f5",
      brandId: "a1f0f424-2222-4f13-bc3d-222222222222",
      url: "https://www.thegioididong.com/laptop-acer"
    },
    {
      categoryId: "8c674d08-7867-4eed-988f-269831fff3f5",
      brandId: "a1f0f424-3333-4f13-bc3d-333333333333",
      url: "https://www.thegioididong.com/laptop-hp-compaq"
    },
    {
      categoryId: "8c674d08-7867-4eed-988f-269831fff3f5",
      brandId: "a1f0f424-4444-4f13-bc3d-444444444444",
      url: "https://www.thegioididong.com/laptop-dell"
    },
    {
      categoryId: "8c674d08-7867-4eed-988f-269831fff3f5",
      brandId: "a1f0f424-5555-4f13-bc3d-555555555555",
      url: "https://www.thegioididong.com/laptop-lenovo"
    },
    {
      categoryId: "52880ab6-6808-44d2-be40-92320db82fca",
      brandId: "c2f0f424-1111-4f13-bc3d-111111111111",
      url: "https://www.thegioididong.com/camera-imou"
    },
    {
      categoryId: "52880ab6-6808-44d2-be40-92320db82fca",
      brandId: "c2f0f424-2222-4f13-bc3d-222222222222",
      url: "https://www.thegioididong.com/camera-tp-link"
    }
  ];

  for (const pair of pairs) {
    await scrapeProductsForBrandCategory(pair.categoryId, pair.brandId, pair.url, browser);
  }

  await browser.close();
  await prisma.$disconnect();
  console.log("🎉 Seeding products completed.");
})();
