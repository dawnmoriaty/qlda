import { IProductImageService } from "@api/domain/services/IProductImageService";
import { Client } from "minio";

type MinioConfig = {
  publicFileBaseUrl: string;
  bucket: string;
  endpoint: string;
  port: number;
  accessKey: string;
  secretKey: string;
  useSSL: boolean;
  isPublicRead: boolean;
};

export class MinioProductImageService implements IProductImageService {
  private client: Client;
  private bucket: string;
  private isPublicRead: boolean;
  private publicFileBaseUrl: string;
  private internalBaseUrl: string;

  constructor(private config: MinioConfig) {
    this.client = new Client({
      endPoint: config.endpoint,
      port: config.port,
      useSSL: config.useSSL,
      accessKey: config.accessKey,
      secretKey: config.secretKey
    });

    this.bucket = config.bucket;
    this.isPublicRead = config.isPublicRead;
    this.publicFileBaseUrl = config.publicFileBaseUrl;

    // Internal base URL used in presigned URLs that need to be replaced for client use
    this.internalBaseUrl = `http${config.useSSL ? "s" : ""}://${config.endpoint}:${config.port}`;
  }

  async uploadImage(
    productId: string,
    imageBuffer: Buffer,
    filename: string,
    contentType: string
  ): Promise<string> {
    await this.ensureBucketExists();
    const objectName = this.buildObjectName(productId, filename);
    await this.client.putObject(this.bucket, objectName, imageBuffer, imageBuffer.length, {
      "Content-Type": contentType || "application/octet-stream"
    });

    return this.getImageUrl(productId, filename);
  }

  async deleteImage(productId: string, filename: string): Promise<void> {
    const objectName = this.buildObjectName(productId, filename);
    await this.client.removeObject(this.bucket, objectName);
  }

  async getImageUrl(productId: string, filename: string): Promise<string> {
    const objectName = this.buildObjectName(productId, filename);
    if (this.isPublicRead) {
      return `${this.publicFileBaseUrl}/${this.bucket}/${objectName}`;
    } else {
      const expirySeconds = 3600;
      return await this.client.presignedGetObject(this.bucket, objectName, expirySeconds);
    }
  }

  async getPresignedUploadUrl(
    productId: string,
    filename: string,
    contentType: string
  ): Promise<{ url: string; objectUrl: string }> {
    await this.ensureBucketExists();
    const objectName = this.buildObjectName(productId, filename);

    // Generate presigned PUT URL
    const rawUrl = await this.client.presignedPutObject(this.bucket, objectName, 60);

    // Replace internal MinIO hostname with public-facing reverse-proxied one
    const publicUploadUrl = rawUrl.replace(this.internalBaseUrl, this.publicFileBaseUrl);

    const objectUrl = `${this.publicFileBaseUrl}/${this.bucket}/${objectName}`;

    return { url: publicUploadUrl, objectUrl };
  }

  private buildObjectName(productId: string, filename: string): string {
    const safeFilename = encodeURIComponent(filename.replace(/\s+/g, "-"));
    return `${productId}/${safeFilename}`;
  }

  private async ensureBucketExists(): Promise<void> {
    const exists = await this.client.bucketExists(this.bucket);
    if (!exists) {
      await this.client.makeBucket(this.bucket, "");
    }
  }
}
