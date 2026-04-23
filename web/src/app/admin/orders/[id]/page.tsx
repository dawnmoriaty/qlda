"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, getOrderCodeFromId } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const ORDER_STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<string>("");
  const router = useRouter();

  const { data: order, isLoading } = useQuery(trpc.order.getById.queryOptions({ id }));

  const { mutate: updateStatus, isPending } = useMutation(
    trpc.order.update.mutationOptions({
      onSuccess: () => {
        toast.success("Cập nhật trạng thái đơn hàng thành công");
        queryClient.invalidateQueries(trpc.order.getById.queryFilter({ id: id }));
        queryClient.invalidateQueries(trpc.order.list.queryFilter({}));
      },
      onError: () => {
        toast.error("Cập nhật trạng thái thất bại");
      }
    })
  );

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return <div className="p-6">Không tìm thấy đơn hàng.</div>;
  }

  const handleStatusUpdate = () => {
    if (!status) {
      toast.warning("Vui lòng chọn trạng thái mới");
      return;
    }
    updateStatus({ id, status: status as (typeof ORDER_STATUSES)[number] });
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 text-black">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <h1 className="text-2xl font-bold">Đơn hàng {getOrderCodeFromId(order.id)}</h1>
        <Button
          variant="outline"
          onClick={() => {
            router.push("/admin/orders");
          }}
          className="text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Trở về danh sách
        </Button>
      </div>
      <div className="space-y-2">
        <div className="text-sm text-muted-foreground">
          Ngày tạo: {new Date(order.createdAt).toLocaleString()}
        </div>
        <div className="text-sm text-muted-foreground">
          Địa chỉ giao hàng: {order.shippingAddress}
        </div>
        <div className="flex items-center gap-2">
          Trạng thái hiện tại:
          <Badge>{order.status}</Badge>
        </div>
        <div className="flex items-center gap-2">
          Tổng tiền:
          <span className="font-semibold text-lg text-black">₫{formatPrice(order.total)}</span>
        </div>
      </div>

      {/* Update Status */}
      <div className="space-y-2">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full">
            <div className="text-white">
              <SelectValue placeholder="Chọn trạng thái mới" />
            </div>
          </SelectTrigger>
          <SelectContent>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleStatusUpdate} disabled={isPending} className="w-full">
          {isPending ? "Đang cập nhật..." : "Cập nhật trạng thái"}
        </Button>
      </div>

      {/* Items */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Danh sách sản phẩm</h2>
        <div className="space-y-2">
          {order.items.map((item) => (
            <div key={item.id} className="border p-2 rounded flex justify-between items-center">
              <div className="text-sm">
                Sản phẩm ID:{" "}
                <span className="font-medium">
                  <Link href={`/admin/products/${item.productId}`} className="hover:underline">
                    {item.productId}
                  </Link>
                </span>
                <br />
                Số lượng: {item.quantity}
              </div>
              <div className="text-sm font-semibold">
                ₫{formatPrice(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
