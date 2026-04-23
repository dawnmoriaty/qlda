"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Copy, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";

export type Brand = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  description?: string | null;
};

export function BrandDeleteButton({ brand }: { brand: Brand }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.brand.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Đã xóa thương hiệu");
        await queryClient.invalidateQueries({ queryKey: trpc.brand.list.queryKey() });
      },
      onError: () => {
        toast.error("Xóa thương hiệu thất bại");
      }
    })
  );

  const handleDeleteBrand = () => {
    const id = toast("Bạn có chắc chắn muốn xóa thương hiệu này?", {
      action: {
        label: "Xóa",
        onClick: () => {
          deleteMutation.mutate({ id: brand.id });
          toast.dismiss(id);
        }
      }
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleDeleteBrand}
      className="flex items-center gap-2 px-2 py-2 text-sm text-destructive hover:bg-red-50 transition"
      disabled={deleteMutation.isPending}
    >
      <Trash2 className="h-4 w-4 text-destructive" />
      <span>{deleteMutation.isPending ? "Đang xóa..." : "Xóa thương hiệu"}</span>
    </DropdownMenuItem>
  );
}

export const columns: ColumnDef<Brand>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Tên thương hiệu
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("name")}</div>
  },
  // If you want description, uncomment:
  // {
  //   accessorKey: "description",
  //   header: "Mô tả",
  //   cell: ({ row }) => (
  //     <div className="text-sm text-muted-foreground truncate max-w-[200px]">
  //       {row.getValue("description") || "-"}
  //     </div>
  //   )
  // },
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
      const brand = row.original;
      const router = useRouter();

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
          <DropdownMenuContent align="end" className="w-44 rounded-lg p-1 shadow-md">
            <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground px-2 py-1">
              Thao tác
            </DropdownMenuLabel>

            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(brand.id)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span>Sao chép ID</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => router.push(`/admin/brands/${brand.id}`)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span>Xem chi tiết</span>
            </DropdownMenuItem>
            <BrandDeleteButton brand={brand} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];
