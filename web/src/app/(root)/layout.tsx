"use client";

import Footer from "@/components/footer";
import Header from "@/components/header";
import LoginRequiredDialog from "@/components/LoginRequiredDialog";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore";
import { useTRPC, useTRPCClient } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";
import { usePathname, useRouter } from "next/navigation";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function Layout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const { isLoginDialogOpen, closeLoginDialog } = useUIStore();
  const loginDialogRef = useRef<HTMLDivElement>(null);
  const trpc = useTRPCClient();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchUser = async () => {
      try {
        const data = await trpc.auth.me.query();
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
  }, [trpc, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close LoginRequiredDialog on outside click
      if (isLoginDialogOpen && loginDialogRef.current && !loginDialogRef.current.contains(target)) {
        closeLoginDialog();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isLoginDialogOpen]);

  return (
    <Suspense>
      <div className={"min-h-screen bg-background"}>
        <Header />
        <div className="bg-gray-200">{children}</div>
        <Footer />
        <div ref={loginDialogRef}>
          <LoginRequiredDialog
            isOpen={isLoginDialogOpen}
            onClose={closeLoginDialog}
            onLogin={() => {
              closeLoginDialog();
              router.push("/auth/login");
            }}
          />
        </div>
      </div>
    </Suspense>
  );
}

export default Layout;
