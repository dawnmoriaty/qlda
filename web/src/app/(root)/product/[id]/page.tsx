"use client";

import { useParams, useRouter, notFound } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import ProductBreadcrumb from "@/components/product/ProductBreadcrumb";
import ProductImageGallery from "@/components/product/ProductImageGallery";
import ProductRating from "@/components/product/ProductRating";
import ProductPrice from "@/components/product/ProductPrice";
import ProductPromotions from "@/components/product/ProductPromotions";
import ProductQuantity from "@/components/product/ProductQuantity";
import ProductActions from "@/components/product/ProductActions";
import ProductTabs from "@/components/product/ProductTabs";
import { capitalizeFirstLetter } from "@/lib/utils";
import { useUIStore } from "@/stores/uiStore";
import { useCartStore } from "@/stores/cartStore";
import { useFavoritesStore } from "@/stores/favoritesStore";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const trpc = useTRPC();
  const { isAuthenticated } = useAuthStore();
  const { openLoginDialog } = useUIStore();
  const { addToCart } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();

  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery(trpc.product.getById.queryOptions({ id }));

  if (!product && !isLoading) {
    notFound();
  }

  const { data: category } = useQuery(
    trpc.category.getById.queryOptions(product?.categoryId ? { id: product.categoryId } : skipToken)
  );

  const images: string[] = product?.productImages?.length
    ? product.productImages.map((img) => img.url)
    : product?.thumbnail
      ? [product.thumbnail]
      : [];

  const stock = product?.stockQuantity ?? 0;
  const isInactive = product?.status !== "ACTIVE";

  const handleQuantityChange = (type: "increase" | "decrease") => {
    if (type === "increase" && quantity < stock) setQuantity(quantity + 1);
    if (type === "decrease" && quantity > 1) setQuantity(quantity - 1);
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) return openLoginDialog();
    if (!product) return;
    if (isInactive) {
      toast.error("Sản phẩm này hiện không còn khả dụng để mua.");
      return;
    }
    addToCart(product.id, quantity);
    toast.success(`✅ Đã thêm vào giỏ hàng: ${product.title}`, { duration: 3000 });
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) return openLoginDialog();
    if (!product) return;
    if (isInactive) {
      toast.error("Sản phẩm này hiện không còn khả dụng để mua.");
      return;
    }
    addToCart(product.id, quantity);
    router.push("/cart");
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    toggleFavorite(product.id);
    const isAdded = isFavorite(product.id);
    toast.message(isAdded ? "❤️ Đã thêm vào yêu thích" : "💔 Đã xóa khỏi yêu thích", {
      description: product.title,
      duration: 2000
    });
  };

  const laptopPromotions = [
    "Tặng kèm chuột không dây trị giá 300.000đ",
    "Giảm 10% khi mua thêm phụ kiện laptop",
    "Bảo hành 24 tháng chính hãng",
    "Miễn phí cài đặt phần mềm trọn đời"
  ];

  const breadcrumbs = [
    { label: "Trang chủ", href: "/" },
    {
      label: capitalizeFirstLetter(category?.name ?? "Sản Phẩm"),
      href: `/?category=${category?.name}`
    },
    { label: product?.title ?? "", href: `/product/${id}` }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-6">
        <ProductBreadcrumb breadcrumbs={breadcrumbs} />

        {isLoading ? (
          <p>Đang tải sản phẩm...</p>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-6">
            {isInactive && (
              <div className="p-4 mb-4 rounded bg-yellow-100 text-yellow-800 font-medium">
                ⚠️ Sản phẩm này hiện đã ngưng bán và không thể thêm vào giỏ hàng.
              </div>
            )}

            <div className="grid gap-8 grid-cols-1 lg:grid-cols-16">
              <ProductImageGallery images={images} productName={product?.title ?? ""} />

              <div className="hidden lg:col-span-1" />

              <div className="space-y-6 lg:col-span-7">
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">{product?.title}</h1>

                <ProductRating rating={0} reviews={0} />

                <ProductPrice
                  price={product ? Math.round(product.price * (1 - product.discount / 100)) : 0}
                  originalPrice={product?.price ?? 0}
                  discount={product?.discount ?? 0}
                />

                <ProductPromotions promotions={laptopPromotions} />

                <ProductQuantity
                  quantity={quantity}
                  stock={stock}
                  onQuantityChange={handleQuantityChange}
                />

                <ProductActions
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                  onToggleFavorite={handleToggleFavorite} // pass into your component
                  isFavorite={product ? isFavorite(product.id) : false} // pass into your component
                  disabled={isInactive}
                />
              </div>
            </div>
          </div>
        )}

        {product && <ProductTabs product={product} relatedProducts={[]} />}
      </div>
    </div>
  );
}
