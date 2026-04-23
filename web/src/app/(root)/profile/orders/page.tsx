"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";
import { useAuthStore } from "@/stores/authStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getOrderCodeFromId } from "@/lib/utils";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";

export default function OrdersPage() {
  const { user } = useAuthStore();
  const trpc = useTRPC();

  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  >("ALL");

  const {
    data: orders,
    isLoading,
    isError,
    refetch
  } = useQuery(trpc.order.getMyOrders.queryOptions());

  const { mutate: cancelOrder, isPending: isCancelling } = useMutation(
    trpc.order.cancel.mutationOptions({
      onSuccess: () => {
        toast.success("Đã hủy đơn hàng thành công.");
        refetch();
      },
      onError: () => {
        toast.error("Không thể hủy đơn hàng, vui lòng thử lại.");
      }
    })
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-black">
        <p>Bạn cần đăng nhập để xem đơn hàng.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-black">
        <p>Đang tải đơn hàng...</p>
      </div>
    );
  }

  if (isError || !orders) {
    return (
      <div className="min-h-screen flex items-center justify-center text-black">
        <p>Không thể tải đơn hàng, vui lòng thử lại.</p>
      </div>
    );
  }

  const filteredOrders =
    statusFilter === "ALL" ? orders : orders.filter((order) => order.status === statusFilter);

  if (orders.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-black">
        <p className="text-lg text-gray-600">Bạn chưa có đơn hàng nào.</p>
        <Link href="/">
          <Button className="bg-orange-500 hover:bg-orange-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tiếp tục mua sắm
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen container mx-auto px-4 py-8">
      <Link href="/">
        <Button variant="outline" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang chủ
        </Button>
      </Link>
      <h1 className="text-2xl font-bold mb-6 text-black">Đơn hàng của bạn</h1>

      <div className="mb-4 max-w-xs">
        <Select
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val as typeof statusFilter)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Lọc theo trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả</SelectItem>
            <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
            <SelectItem value="PAID">Đã thanh toán</SelectItem>
            <SelectItem value="SHIPPED">Đang giao</SelectItem>
            <SelectItem value="DELIVERED">Đã giao</SelectItem>
            <SelectItem value="CANCELLED">Đã hủy</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <Card key={order.id}>
            <CardContent className="p-4 space-y-2 text-black">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Mã đơn: {getOrderCodeFromId(order.id)}</span>
                <Badge
                  variant={
                    order.status === "SHIPPED"
                      ? "default"
                      : order.status === "CANCELLED"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {order.status}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">
                Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
              <p className="text-sm text-gray-600">Địa chỉ: {order.shippingAddress}</p>

              <div className="space-y-1">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <span>
                      {item.product.title} x {item.quantity}
                    </span>
                    <span>
                      ₫
                      {(
                        item.product.price *
                        (1 - item.product.discount / 100) *
                        item.quantity
                      ).toLocaleString("vi-VN")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Tổng:</span>
                <span className="text-red-600">₫{order.total.toLocaleString("vi-VN")}</span>
              </div>

              {order.status === "PENDING" && (
                <Button
                  variant="destructive"
                  disabled={isCancelling}
                  onClick={() => cancelOrder({ orderId: order.id })}
                  className="mt-2"
                >
                  {isCancelling ? "Đang hủy..." : "Hủy đơn hàng"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
