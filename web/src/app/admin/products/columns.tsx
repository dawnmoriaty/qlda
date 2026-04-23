"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown, Copy, Eye, Image as ImageIcon, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Product type
export type Product = {
  id: string;
  sku: string;
  title: string;
  price: number;
  discount: number;
  thumbnail?: string;
  stockQuantity: number;
  status: "ACTIVE" | "INACTIVE" | "DELETED";
  categoryId: string;
  brandId: string;
  description?: string | null;
  configuration?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
};

// View Product Details Button
const ProductDetailsButton = ({ product }: { product: { id: string } }) => {
  const router = useRouter();
  return (
    <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}`)}>
      <Eye className="h-4 w-4 mr-2" />
      Xem chi tiết
    </DropdownMenuItem>
  );
};

// Manage Product Images Button
const ProductImagesButton = ({ product }: { product: { id: string } }) => {
  const router = useRouter();
  return (
    <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}/images`)}>
      <ImageIcon className="h-4 w-4 mr-2" />
      Quản lý hình ảnh
    </DropdownMenuItem>
  );
};

export function ProductDeleteButton({ product }: { product: Product }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.product.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Đã xóa sản phẩm");
        await queryClient.invalidateQueries(trpc.product.list.queryFilter());
      },
      onError: () => {
        toast.error("Xóa sản phẩm thất bại");
      }
    })
  );

  const handleDeleteProduct = () => {
    const id = toast("Bạn có chắc chắn muốn xóa sản phẩm này?", {
      action: {
        label: "Xóa",
        onClick: () => {
          deleteMutation.mutate({ id: product.id });
          toast.dismiss(id);
        }
      }
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleDeleteProduct}
      className="flex items-center gap-2 px-2 py-2 text-sm text-destructive hover:bg-red-50 transition"
      disabled={deleteMutation.isPending}
    >
      <Trash2 className="h-4 w-4 text-destructive" />
      <span>{deleteMutation.isPending ? "Đang xóa..." : "Xóa sản phẩm"}</span>
    </DropdownMenuItem>
  );
}

export const columns: ColumnDef<Product>[] = [
  // {
  //   id: "select",
  //   header: ({ table }) => (
  //     <Checkbox
  //       checked={
  //         table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")
  //       }
  //       onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
  //       aria-label="Chọn tất cả"
  //     />
  //   ),
  //   cell: ({ row }) => (
  //     <Checkbox
  //       checked={row.getIsSelected()}
  //       onCheckedChange={(value) => row.toggleSelected(!!value)}
  //       aria-label="Chọn dòng"
  //     />
  //   ),
  //   enableSorting: false,
  //   enableHiding: false
  // },
  {
    accessorKey: "sku",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => {
          column.toggleSorting(column.getIsSorted() === "asc");
        }}
      >
        SKU
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    )
  },
  {
    accessorKey: "title",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Tên sản phẩm
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    )
  },
  {
    accessorKey: "price",
    header: () => <div className="text-right">Giá</div>,
    cell: ({ row }) => {
      const price = parseFloat(row.getValue("price"));
      return <div className="text-right font-medium">{price.toLocaleString()}₫</div>;
    }
  },
  {
    accessorKey: "discount",
    header: () => <div className="text-right">Giảm giá</div>,
    cell: ({ row }) => {
      const discount = parseFloat(row.getValue("discount"));
      return <div className="text-right font-medium">{discount}%</div>;
    }
  },
  {
    accessorKey: "stockQuantity",
    header: () => <div className="text-right">Kho</div>,
    cell: ({ row }) => {
      const stock = row.getValue("stockQuantity") as number;
      return <div className="text-right">{stock}</div>;
    }
  },
  {
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ row }) => {
      const status = row.getValue("status") as Product["status"];
      return (
        <Badge
          variant="outline"
          className={`text-xs font-semibold px-2 py-1 rounded ${
            status === "ACTIVE"
              ? "bg-green-100 text-green-800"
              : status === "INACTIVE"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-gray-100 text-gray-800"
          }`}
        >
          {status}
        </Badge>
      );
    }
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt"));
      return <div className="text-sm text-muted-foreground">{date.toLocaleDateString()}</div>;
    }
  },
  {
    accessorKey: "updatedAt",
    header: "Ngày cập nhật",
    cell: ({ row }) => {
      const date = new Date(row.getValue("updatedAt"));
      return <div className="text-sm text-muted-foreground">{date.toLocaleDateString()}</div>;
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const product = row.original;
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
              onClick={() => navigator.clipboard.writeText(product.id)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span>Sao chép ID</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <ProductDetailsButton product={product} />
            <ProductImagesButton product={product} />
            <ProductDeleteButton product={product} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];
