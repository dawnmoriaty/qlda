"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Copy, Eye, MoreHorizontal } from "lucide-react";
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
import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";

export type Category = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  description?: string | null;
};

export function CategoryDeleteButton({ category }: { category: Category }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.category.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Đã xóa danh mục");
        await queryClient.invalidateQueries(trpc.category.list.queryFilter());
      },
      onError: () => {
        toast.error("Xóa danh mục thất bại");
      }
    })
  );

  const handleDeleteCategory = () => {
    const id = toast("Bạn có chắc chắn muốn xóa danh mục này?", {
      action: {
        label: "Xóa",
        onClick: () => {
          deleteMutation.mutate({ id: category.id });
          toast.dismiss(id);
        }
      }
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleDeleteCategory}
      className="flex items-center gap-2 px-2 py-2 text-sm text-destructive hover:bg-red-50 transition"
      disabled={deleteMutation.isPending}
    >
      <Trash2 className="h-4 w-4 text-destructive" />
      <span>{deleteMutation.isPending ? "Đang xóa..." : "Xóa danh mục"}</span>
    </DropdownMenuItem>
  );
}

export const columns: ColumnDef<Category>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Tên danh mục
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("name")}</div>
  },
  //   {
  //     accessorKey: "description",
  //     header: "Mô tả",
  //     cell: ({ row }) => (
  //       <div className="text-sm text-muted-foreground truncate max-w-[200px]">
  //         {row.getValue("description") || "-"}
  //       </div>
  //     )
  //   },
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
      const category = row.original;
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
              onClick={() => navigator.clipboard.writeText(category.id)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span>Sao chép ID</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => router.push(`/admin/categories/${category.id}`)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span>Xem chi tiết</span>
            </DropdownMenuItem>
            <CategoryDeleteButton category={category} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];
