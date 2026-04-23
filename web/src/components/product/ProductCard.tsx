"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Heart } from "lucide-react";
import Link from "next/link";
import ImageFallback from "@/components/ImageFallBack";
import { capitalizeFirstLetter, formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  title: string;
  price: number;
  discount: number;
  categoryId: string;
  thumbnail?: string;
}

interface ProductCardProps {
  product: Product;
  categoryName?: string;
  isFavorite: (productId: string) => boolean;
  handleToggleFavorite: (productId: string) => void;
  handleAddToCart: (product: Product) => void;
  handleBuyNow: (product: Product) => void;
}

export default function ProductCard({
  product,
  categoryName,
  isFavorite,
  handleToggleFavorite,
  handleAddToCart,
  handleBuyNow
}: ProductCardProps) {
  const hasDiscount = product.discount > 0;
  return (
    <Card className="group hover:shadow-lg transition-shadow ">
      <Link href={`/product/${product.id}`}>
        <CardContent className="p-2">
          <div className="relative mb-4 h-[140px] w-full overflow-hidden rounded-lg">
            <ImageFallback
              src={product.thumbnail || "/placeholder.svg"}
              alt={product.title || "Ảnh sản phẩm"}
              fill
              className="object-cover transition-transform hover:scale-105"
              unoptimized
            />
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100">
              <Button
                size="sm"
                variant="secondary"
                className="w-8 h-8 p-0"
                aria-label={isFavorite(product.id) ? "Unfavorite" : "Add to favorites"}
                onClick={(e) => {
                  e.preventDefault();
                  handleToggleFavorite(product.id);
                }}
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite(product.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                  }`}
                />
              </Button>
            </div>
          </div>

          <Badge className="mb-2 truncate max-w-full">
            {capitalizeFirstLetter(categoryName || "Không rõ danh mục")}
          </Badge>

          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.title}</h3>

          <p className="text-lg font-bold text-red-600">
            {formatPrice(product.price * (1 - product.discount / 100))}₫
          </p>
          <div
            className={`flex items-center space-x-2 ${hasDiscount && product.price ? "" : "invisible"}`}
          >
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.price)}₫
            </span>
            <Badge className="bg-red-500">-{product.discount}%</Badge>
          </div>
        </CardContent>
      </Link>

      <CardFooter className="p-2 pt-0 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="bg-black text-white"
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            handleAddToCart(product);
          }}
        >
          <ShoppingCart className="w-4 h-4 mr-1" />
          Thêm
        </Button>
        <Button
          className="bg-red-600 text-white hover:bg-red-500 cursor-pointer"
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            handleBuyNow(product);
          }}
        >
          Mua ngay
        </Button>
      </CardFooter>
    </Card>
  );
}
