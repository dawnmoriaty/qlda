import {
  Home,
  User,
  Settings,
  CarTaxiFront,
  Package,
  ClipboardList,
  ShoppingCart
} from "lucide-react";

export const adminSidebarLinks = [
  { icon: Home, label: "Dashboard", href: "/admin" },
  { icon: User, label: "Users", href: "/admin/users" },
  { icon: Package, label: "Products", href: "/admin/products" },
  { icon: ClipboardList, label: "Orders", href: "/admin/orders" },
  { icon: ShoppingCart, label: "Carts", href: "/admin/carts" }
];
