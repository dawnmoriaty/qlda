"use client";

import { Heart, HeartOff, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductActionsProps {
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  disabled?: boolean;
}

export default function ProductActions({
  onAddToCart,
  onBuyNow,
  onToggleFavorite,
  isFavorite,
  disabled = false
}: ProductActionsProps) {
  return (
    <div className="space-y-3">
      <div className="flex space-x-4">
        <Button
          onClick={onToggleFavorite}
          variant="outline"
          className={`py-3 ${
            isFavorite
              ? "bg-pink-600 text-white hover:bg-pink-500"
              : "bg-gray-200 text-black hover:bg-gray-300"
          } cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          disabled={false}
        >
          {isFavorite ? (
            <>
              <Heart className="w-5 h-5 mr-2" />
              Bỏ Yêu thích
            </>
          ) : (
            <>
              <HeartOff className="w-5 h-5 mr-2" />
              Thêm Yêu thích
            </>
          )}
        </Button>
        <Button
          onClick={onAddToCart}
          variant="outline"
          className="flex-1 py-3 bg-black text-white hover:bg-gray-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={disabled}
        >
          <ShoppingCart className="w-5 h-5 mr-2" />
          Thêm
        </Button>
        <Button
          onClick={onBuyNow}
          className="flex-1 py-3 bg-red-600 text-white hover:bg-red-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={disabled}
        >
          Mua Ngay
        </Button>
      </div>
    </div>
  );
}
