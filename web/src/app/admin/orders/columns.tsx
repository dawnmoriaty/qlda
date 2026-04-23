"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Eye, MoreHorizontal, Trash2, User, UserIcon } from "lucide-react";
import { getOrderCodeFromId } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useTRPC, useTRPCClient } from "@/utils/trpc";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";

// Type inference for clarity
type Order = {
  status: "PENDING" | "PAID" | "CANCELLED" | "SHIPPED" | "DELIVERED";
  id: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  total: number;
  shippingAddress: string;
  items: {
    id: string;
    createdAt: string;
    updatedAt: string;
    price: number;
    productId: string;
    quantity: number;
  }[];
};

const OrderDetailsButton = ({ order }: { order: { id: string } }) => {
  const router = useRouter();

  return (
    <DropdownMenuItem
      onClick={() => router.push(`/admin/orders/${order.id}`)}
      className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
    >
      <Eye className="h-4 w-4 text-muted-foreground" />
      <span>Xem chi tiết</span>
    </DropdownMenuItem>
  );
};

export function ViewCustomerButton({ userId }: { userId: string }) {
  const router = useRouter();
  const trpcClient = useTRPCClient();

  const handleViewCustomer = async () => {
    try {
      const user = await trpcClient.user.getById.query({ id: userId });
      if (user) {
        router.push(`/admin/users/${userId}`);
      } else {
        toast.warning("Không thể kiểm tra người dùng.", {
          description: "Người dùng có thể đã bị xóa "
        });
      }
    } catch (error) {
      toast.error("Không thể kiểm tra người dùng.", {
        description: "Người dùng có thể đã bị xóa "
      });
    }
  };

  return (
    <DropdownMenuItem
      onClick={handleViewCustomer}
      className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
    >
      <UserIcon className="h-4 w-4 text-muted-foreground" />
      <span>Xem khách hàng</span>
    </DropdownMenuItem>
  );
}

export function OrderDeleteButton({ order }: { order: Order }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.order.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Đã xóa đơn hàng");
        await queryClient.invalidateQueries(trpc.order.list.queryFilter());
      },
      onError: () => {
        toast.error("Xóa đơn hàng thất bại");
      }
    })
  );

  const handleDeleteOrder = () => {
    const id = toast("Bạn có chắc chắn muốn xóa đơn hàng này?", {
      action: {
        label: "Xóa",
        onClick: () => {
          deleteMutation.mutate({ id: order.id });
          toast.dismiss(id);
        }
      }
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleDeleteOrder}
      className="flex items-center gap-2 px-2 py-2 text-sm text-destructive hover:bg-red-50 transition"
      disabled={deleteMutation.isPending}
    >
      <Trash2 className="h-4 w-4 text-destructive" />
      <span>{deleteMutation.isPending ? "Đang xóa..." : "Xóa đơn hàng"}</span>
    </DropdownMenuItem>
  );
}

export const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: "Mã đơn",
    cell: ({ row }) => (
      <div className="text-sm font-medium truncate max-w-[150px]">
        {getOrderCodeFromId(row.getValue("id"))}
      </div>
    )
  },
  //   {
  //     accessorKey: "userId",
  //     header: "Mã khách",
  //     cell: ({ row }) => (
  //       <div className="text-sm text-muted-foreground truncate max-w-[150px]">
  //         {row.getValue("userId")}
  //       </div>
  //     )
  //   },
  {
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ row }) => {
      const status = row.getValue("status") as Order["status"];
      const color =
        status === "PAID"
          ? "green"
          : status === "PENDING"
            ? "yellow"
            : status === "CANCELLED"
              ? "red"
              : status === "SHIPPED"
                ? "blue"
                : "teal";
      return (
        <Badge
          variant="secondary"
          className={`border-${color}-300 text-${color}-700 bg-${color}-50`}
        >
          {status}
        </Badge>
      );
    }
  },
  {
    accessorKey: "total",
    header: "Tổng tiền",
    cell: ({ row }) => {
      const total = row.getValue("total") as number;
      return <div className="text-sm">{total.toLocaleString()}₫</div>;
    }
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt") as string);
      return (
        <div className="text-sm text-muted-foreground">{date.toLocaleDateString("vi-VN")}</div>
      );
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const order = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-muted transition"
            >
              <span className="sr-only">Mở menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 rounded-lg border bg-background p-1 shadow-md"
          >
            <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground px-2 py-1">
              Thao tác
            </DropdownMenuLabel>

            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(order.id)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span>Sao chép ID</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {/* View Order Details Button */}
            <OrderDetailsButton order={order} />

            {/* View Customer Profile */}
            <ViewCustomerButton userId={order.userId} />

            {/* Optional: Cancel or Delete Order button */}
            <OrderDeleteButton order={order} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];
