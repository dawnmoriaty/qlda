"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Package, ShoppingCart, LogOut, Home, Tag } from "lucide-react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupContent
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";

export default function AdminSidebar() {
  const { logout } = useAuthStore();
  const pathname = usePathname();

  const sidebarItems = [
    { icon: LayoutDashboard, title: "Dashboard", href: "/admin" },
    { icon: Users, title: "Người dùng", href: "/admin/users" },
    { icon: Package, title: "Sản phẩm", href: "/admin/products" },
    { icon: Tag, title: "Danh Mục", href: "/admin/categories" },
    { icon: Tag, title: "Thương Hiệu", href: "/admin/brands" },
    { icon: ShoppingCart, title: "Đơn hàng", href: "/admin/orders" }
  ];

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/admin">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-orange-600 text-white">
                  <img src="/img/logo.png" alt="logo" className="w-6 h-6 rounded-full" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">TechStore</span>
                  <span className="text-xs">Công nghệ cho mọi nhà</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {sidebarItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    className={cn(
                      isActive(item.href) &&
                        "bg-orange-50 text-orange-600 hover:bg-orange-50 hover:text-orange-600"
                    )}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="text-blue-600 hover:bg-blue-50 hover:text-blue-600"
            >
              <Link href="/">
                <Home className="h-5 w-5" />
                <span>Quay về trang chủ</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              className="text-red-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-5 w-5" />
              <span>Đăng xuất</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
