"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import Footer from "@/components/footer";
import { useCartStore } from "@/stores/cartStore";
import ImageFallback from "@/components/ImageFallBack";
import { formatPrice } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, toggleSelection, selectAll } = useCartStore();
  const router = useRouter();
  const trpc = useTRPC();

  const { data, isLoading } = useQuery(
    trpc.product.list.queryOptions({
      paging: { limit: 100 },
      condition: {}
    })
  );

  const products = data?.data ?? [];

  const productMap = new Map(products.map((p) => [p.id, p]));

  // Merge cart items with product data
  const mergedItems = items
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null; // skip if product no longer exists
      return { ...item, product };
    })
    .filter(Boolean) as Array<{
    productId: string;
    quantity: number;
    selected: boolean;
    product: (typeof products)[0];
  }>;

  useEffect(() => {
    let foundInactive = false;
    mergedItems.forEach((item) => {
      if (item.selected && item.product.status !== "ACTIVE") {
        toggleSelection(item.product.id);
        foundInactive = true;
      }
    });

    if (foundInactive) {
      toast.warning("Một số sản phẩm trong giỏ đã ngừng bán và không thể thanh toán.", {
        id: "cart-inactive-warning"
      });
    }
  }, [mergedItems, toggleSelection]);

  const activeItems = mergedItems.filter((item) => item.product.status === "ACTIVE");
  const selectedItems = activeItems.filter((item) => item.selected);
  const selectedTotalPrice = selectedItems.reduce(
    (total, item) => total + item.quantity * item.product.price * (1 - item.product.discount / 100),
    0
  );

  const handleSelectAll = (checked: boolean) => {
    activeItems.forEach((item) => {
      if (checked && !item.selected) toggleSelection(item.product.id);
      if (!checked && item.selected) toggleSelection(item.product.id);
    });
  };

  const allSelected = activeItems.length > 0 && activeItems.every((item) => item.selected);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Đang tải giỏ hàng...</p>
      </div>
    );
  }

  if (mergedItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Giỏ hàng của bạn đang trống</h2>
          <p className="text-gray-600 mb-8">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
          <Link href="/">
            <Button className="bg-orange-500 hover:bg-orange-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tiếp tục mua sắm
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng của bạn</h1>
          <p className="text-gray-600">
            Bạn có {mergedItems.length} sản phẩm trong giỏ ({selectedItems.length} được chọn)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-1 lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 pb-4 border-b border-gray-200 mb-4">
                  <Checkbox checked={allSelected} onCheckedChange={handleSelectAll} />
                  <span className="text-sm font-medium text-gray-900">
                    Chọn tất cả ({activeItems.length} sản phẩm có thể chọn)
                  </span>
                </div>

                <div className="space-y-6">
                  {mergedItems.map((item) => {
                    const isInactive = item.product.status !== "ACTIVE";
                    return (
                      <div
                        key={item.product.id}
                        className={`flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-gray-200 pb-4 last:border-0 ${
                          item.selected && !isInactive ? "bg-orange-50 p-4 rounded-lg" : ""
                        }`}
                      >
                        <div className="flex gap-3 items-start w-full">
                          <Checkbox
                            checked={item.selected}
                            onCheckedChange={() => {
                              if (!isInactive) toggleSelection(item.product.id);
                            }}
                            disabled={isInactive}
                            className="mt-1"
                          />

                          <Link href={`/product/${item.product.id}`} className="flex-shrink-0">
                            <ImageFallback
                              src={item.product.thumbnail || ""}
                              alt={item.product.title}
                              width={80}
                              height={80}
                              className="w-20 h-20 object-cover rounded-lg hover:opacity-80 transition-opacity"
                            />
                          </Link>

                          <div className="flex-1">
                            <div className="flex items-center gap-1">
                              <Link href={`/product/${item.product.id}`}>
                                <h3 className="text-sm font-semibold text-gray-900 hover:text-orange-500 line-clamp-2">
                                  {item.product.title}
                                </h3>
                              </Link>
                              {isInactive && (
                                <Badge variant="destructive" className="ml-2">
                                  <Ban className="w-3 h-3 mr-1" />
                                  Ngưng bán
                                </Badge>
                              )}
                            </div>
                            <div className="mt-2">
                              <span className="text-red-600 font-bold text-sm">
                                ₫
                                {formatPrice(
                                  item.product.price * (1 - item.product.discount / 100)
                                )}
                              </span>
                              {item.product.discount > 0 && (
                                <span className="ml-2 text-xs line-through text-gray-500">
                                  ₫{formatPrice(item.product.price)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 mt-4 lg:mt-0 w-full lg:w-auto">
                          <div className="flex items-center border border-gray-300 rounded-lg text-black">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              disabled={item.quantity <= 1 || isInactive}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-4 text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              disabled={isInactive}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-sm font-bold text-gray-900">
                            ₫
                            {formatPrice(
                              item.quantity * item.product.price * (1 - item.product.discount / 100)
                            )}
                          </p>

                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-2 text-red-500 hover:bg-red-100 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-4">
              <CardContent className="p-6 text-black">
                <h3 className="text-lg font-semibold mb-4">Tóm tắt đơn hàng</h3>
                <div className="mb-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Tạm tính:</span>
                    <span>₫{formatPrice(selectedTotalPrice)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-red-600">
                    <span>Tổng cộng:</span>
                    <span>₫{formatPrice(selectedTotalPrice)}</span>
                  </div>
                </div>

                <Button
                  className="w-full bg-orange-500 hover:bg-orange-600 mb-3"
                  disabled={selectedItems.length === 0}
                  onClick={() => {
                    if (selectedItems.length > 0) {
                      router.push("/checkout");
                    }
                  }}
                >
                  Tiến hành thanh toán ({selectedItems.length})
                </Button>

                <Link href="/">
                  <Button variant="outline" className="w-full text-white">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Tiếp tục mua sắm
                  </Button>
                </Link>

                {selectedItems.length === 0 && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                    💡 Vui lòng chọn sản phẩm để thanh toán
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
