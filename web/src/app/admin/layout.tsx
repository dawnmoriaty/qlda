"use client";

import AdminSidebar from "@/components/admin/AdminSidebar";
import { Separator } from "@/components/ui/separator";
import { SidebarProvider, SidebarTrigger, SidebarInset, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useTRPCClient } from "@/utils/trpc";
import { TRPCClientError } from "@trpc/client";
import { useRouter } from "next/navigation";
import React, { ReactNode, useEffect } from "react";
import { toast } from "sonner";

const Layout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const trpc = useTRPCClient();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await trpc.auth.me.query();
        if (data.role !== "ADMIN") {
          useAuthStore.getState().logout();
          toast.error("Bạn không phải quản trị viên. Trở về trang chủ.", {
            id: "role-insufficent-toast"
          });
          router.replace("/");
        }
      } catch (error) {
        if (error instanceof TRPCClientError) {
          if (error.data?.code === "UNAUTHORIZED") {
            useAuthStore.getState().logout();
            toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", {
              id: "session-invalid-toast"
            });
            router.replace("/");
          } else {
            toast.error(error.message, {
              id: "session-invalid-toast"
            });
            console.error(error);
          }
        } else {
          console.error(error);
        }
      }
    };
    fetchUser();
  });

  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>
        {/* <main className="flex-1 bg-gray-100 p-6">{children}</main> */}
        {/* <header className="flex h-16 shrink-0 items-center gap-2 px-4 bg-gray-100"> */}
        {/* </header> */}
        <div className="flex flex-1 flex-col gap-2 p-2 pt-0 bg-gray-50">
          <SidebarTrigger className="-ml-1" />
          <div className="min-h-[100vh] flex-1 rounded-xl shadow md:min-h-min">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout;
