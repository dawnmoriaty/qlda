"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Copy, Eye, MoreHorizontal, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type User = {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  status: "ACTIVE" | "INACTIVE" | "DELETED";
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
  updatedAt: string;
};

const UserDetailsButton = ({ user }: { user: { id: string } }) => {
  const router = useRouter();

  const handleViewDetails = () => {
    router.push(`/admin/users/${user.id}`);
  };

  return (
    <DropdownMenuItem
      onClick={handleViewDetails}
      className="flex items-center gap-2 cursor-pointer"
    >
      <Eye className="h-4 w-4 text-muted-foreground" />
      <span>Xem chi tiết</span>
    </DropdownMenuItem>
  );
};

export function UserDeleteButton({ user }: { user: User }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.user.delete.mutationOptions({
      onSuccess: async () => {
        toast.success("Đã xóa người dùng");
        await queryClient.invalidateQueries(trpc.user.list.queryFilter());
      },
      onError: () => {
        toast.error("Xóa người dùng thất bại");
      }
    })
  );

  const handleDeleteUser = () => {
    const id = toast("Bạn có chắc chắn muốn xóa người dùng này?", {
      action: {
        label: "Xóa",
        onClick: () => {
          deleteMutation.mutate({ id: user.id });
          toast.dismiss(id);
        }
      }
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleDeleteUser}
      className="flex items-center gap-2 px-2 py-2 text-sm text-destructive hover:bg-red-50 transition"
      disabled={deleteMutation.isPending}
    >
      <Trash2 className="h-4 w-4 text-destructive" />
      <span>{deleteMutation.isPending ? "Đang xóa..." : "Xóa người dùng"}</span>
    </DropdownMenuItem>
  );
}

export const columns: ColumnDef<User>[] = [
  {
    id: "fullName",
    header: "Họ và Tên",
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    cell: ({ row }) => {
      const fullName = row.getValue("fullName") as string;
      return <div className="font-medium text-sm">{fullName}</div>;
    }
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      return <div className="text-sm text-muted-foreground">{email}</div>;
    }
  },
  {
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;

      const color = status === "ACTIVE" ? "green" : status === "INACTIVE" ? "yellow" : "gray";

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
    accessorKey: "role",
    header: "Vai trò",
    cell: ({ row }) => {
      const role = row.getValue("role") as string;
      const color = role === "ADMIN" ? "blue" : "purple";

      return (
        <Badge
          variant="secondary"
          className={`border-${color}-300 text-${color}-700 bg-${color}-50 uppercase`}
        >
          {role}
        </Badge>
      );
    }
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-muted transition"
            >
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
              <span className="sr-only">Open menu</span>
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
              onClick={() => navigator.clipboard.writeText(user.id)}
              className="flex items-center gap-2 px-2 py-2 text-sm hover:bg-muted transition"
            >
              <Copy className="h-4 w-4 text-muted-foreground" />
              <span>Sao chép ID</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <UserDetailsButton user={user} />

            <DropdownMenuSeparator />
            <UserDeleteButton user={user} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
  }
];
