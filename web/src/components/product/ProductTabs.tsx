"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type TabType = "description" | "features" | "review" | "similar";

interface Product {
  id: string;
  title: string;
  price: number;
  discount: number;
  description?: string | null;
  stockQuantity: number;
  configuration?: Record<string, any>;
  thumbnail?: string;
  productImages?: { id: string; url: string; createdAt: string; updatedAt: string }[];
}

interface RelatedProduct {
  id: string;
  title: string;
  price: number;
  discount: number;
  originalPrice?: number;
  thumbnail?: string;
}

interface ProductTabsProps {
  product: Product;
  relatedProducts: RelatedProduct[];
}

export default function ProductTabs({ product, relatedProducts }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>("description");

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  const getFormattedSpecifications = () => {
    const specs: Record<string, any> = {};

    if (!product || !product.configuration || Object.keys(product.configuration).length === 0) {
      return {
        "Thông tin": "Chưa có thông số kỹ thuật chi tiết cho sản phẩm này"
      };
    }

    for (const [key, value] of Object.entries(product.configuration)) {
      specs[key] = value;
    }

    return specs;
  };

  const specifications = getFormattedSpecifications();

  return (
    <div className="bg-white rounded-lg shadow-sm mt-6">
      {/* Tabs */}
      <div className="flex border-b">
        {(["description", "features", "review", "similar"] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab
                ? "border-b-2 border-orange-500 text-orange-500"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {
              {
                description: "Mô tả sản phẩm",
                features: "Thông số kỹ thuật",
                review: "Đánh giá",
                similar: "Sản phẩm khác"
              }[tab]
            }
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-6">
        {activeTab === "description" && (
          <div className="prose max-w-none text-gray-700">
            {product?.description ? (
              product.description.split("\n").map((para, i) => <p key={i}>{para}</p>)
            ) : (
              <p>{product?.title ?? "Sản phẩm"} là một sản phẩm chất lượng cao.</p>
            )}
          </div>
        )}

        {activeTab === "features" && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông số kỹ thuật chi tiết</h3>
            <div className="bg-gray-50 rounded-lg overflow-hidden divide-y divide-gray-200">
              {Object.entries(specifications).map(([key, value], i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 hover:bg-gray-100 transition-colors"
                >
                  <div className="font-medium text-gray-900">{key}:</div>
                  <div className="text-gray-700 col-span-2">
                    {Array.isArray(value) ? (
                      <ul className="space-y-1">
                        {value.map((item, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="text-gray-400 mr-2">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span>{String(value)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "review" && (
          <div className="space-y-6">
            <div className="text-center text-sm text-gray-600">
              <p>Hiện chưa có đánh giá cho sản phẩm này.</p>
            </div>
          </div>
        )}

        {activeTab === "similar" && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sản phẩm tương tự</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p) => (
                <Link key={p.id} href={`/product/${p.id}`}>
                  <div className="border rounded-lg p-2 hover:shadow-md transition-shadow cursor-pointer">
                    <Image
                      src={p.thumbnail || "/placeholder.svg"}
                      alt={p.title}
                      width={200}
                      height={200}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <h3 className="text-sm font-medium line-clamp-2">{p.title}</h3>
                    <div className="mt-2">
                      <p className="text-orange-500 font-medium">₫{p.price}</p>
                      <div className="text-sm text-gray-500 line-through">₫{p.originalPrice}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
