"use client";

import type React from "react";

import {
  Search,
  ShoppingCart,
  User,
  Heart,
  X,
  LogOut,
  UserCircle,
  ChevronDown,
  Menu,
  ShieldCheck,
  Package
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import SearchSuggestions from "@/components/search/SearchSuggestions";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { useUIStore } from "@/stores/uiStore";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import ImageFallback from "@/components/ImageFallBack";

export default function Header() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();

  const { getTotalItems } = useCartStore();
  const { user, logout, isAuthenticated } = useAuthStore();
  const { favorites, removeFromFavorites } = useFavoritesStore();
  const { openLoginDialog } = useUIStore();
  const trpc = useTRPC();

  const totalCartItems = getTotalItems();

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    if (searchQuery) {
      params.set("search", searchQuery);
    } else {
      params.delete("search");
    }
    router.push(`/?${params.toString()}`);
    setShowSuggestions(false);
    setShowMobileSearch(false);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    const params = new URLSearchParams(window.location.search);
    params.delete("search");
    router.push(`${window.location.pathname}?${params.toString()}`);
    setShowSuggestions(false);
  };

  const handleLogout = () => {
    router.push("/");
    logout();
  };

  const { data, isLoading } = useQuery(
    trpc.product.list.queryOptions({ paging: { limit: 100 }, condition: {} })
  );

  const products = data?.data ?? [];

  const getFavoriteProducts = () => {
    return products.filter((product) => favorites.includes(product.id));
  };

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm border-b">
        <div className="container mx-auto px-3 sm:px-4">
          {/* Main Header */}
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden">
              <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild className="text-black">
                  <Button variant="ghost" size="icon" className="mr-2">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetHeader className="p-4 border-b">
                    <SheetTitle className="text-left">Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col h-full">
                    {/* User Section */}
                    <div className="p-4 border-b">
                      {isAuthenticated && user ? (
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{user.email}</p>
                          </div>
                        </div>
                      ) : (
                        <Link href="/auth/login" onClick={() => setIsMenuOpen(false)}>
                          <Button className="w-full">
                            <User className="w-4 h-4 mr-2" />
                            Đăng nhập
                          </Button>
                        </Link>
                      )}
                    </div>

                    {/* Navigation Links */}
                    <div className="flex-1 p-4 space-y-2">
                      {isAuthenticated && (
                        <>
                          <Separator className="my-4" />
                          <Link
                            href="/profile"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50"
                          >
                            <UserCircle className="w-5 h-5 text-gray-600" />
                            <span>Hồ sơ</span>
                          </Link>
                          <Link
                            href="/profile/orders"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50"
                          >
                            <Package className="w-5 h-5 text-gray-600" />
                            <span>Đơn hàng</span>
                          </Link>
                          {user?.role === "ADMIN" && (
                            <Link
                              href="/admin"
                              onClick={() => setIsMenuOpen(false)}
                              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50"
                            >
                              <ShieldCheck className="w-5 h-5 text-gray-600" />
                              <span>Quản trị</span>
                            </Link>
                          )}
                        </>
                      )}
                    </div>

                    {/* Logout Button */}
                    {isAuthenticated && (
                      <div className="p-4 border-t">
                        <Button
                          variant="outline"
                          className="w-full text-red-600 border-red-200 hover:bg-red-50 bg-transparent"
                          onClick={() => {
                            handleLogout();
                            setIsMenuOpen(false);
                          }}
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Đăng xuất
                        </Button>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg overflow-hidden">
                  <img
                    src="/favicon.png?height=40&width=40"
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg sm:text-xl font-bold text-gray-900">TechStore</h1>
                  <p className="hidden lg:block text-xs text-gray-500">Công nghệ cho mọi nhà</p>
                </div>
              </Link>
            </div>

            {/* Desktop Search */}
            <div className="hidden lg:block flex-1 max-w-xl mx-8" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
                <Input
                  ref={inputRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Tìm kiếm camera, laptop, thiết bị..."
                  className="pl-10 pr-10"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <SearchSuggestions
                  query={searchQuery}
                  isVisible={showSuggestions}
                  onClose={() => setShowSuggestions(false)}
                  onSelectSuggestion={(suggestion: string) => setSearchQuery(suggestion)}
                  isMobile={false}
                />
              </form>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-1 sm:space-x-2 text-black">
              {/* Mobile Search Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setShowMobileSearch(true)}
              >
                <Search className="w-5 h-5" />
              </Button>

              {/* Desktop User Menu */}
              <div className="hidden lg:block">
                {isAuthenticated && user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900 max-w-32 truncate hover:text-white">
                          {user.email}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Tài khoản</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="flex items-center gap-2">
                          <UserCircle className="w-4 h-4" />
                          Hồ sơ
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/profile/orders" className="flex items-center gap-2">
                          <Package className="w-4 h-4" />
                          Đơn hàng
                        </Link>
                      </DropdownMenuItem>
                      {user?.role === "ADMIN" && (
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" />
                            Quản trị
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                        <LogOut className="w-4 h-4 mr-2" />
                        Đăng xuất
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link href="/auth/login">
                    <Button size="sm">
                      <User className="w-4 h-4 mr-2" />
                      <span className="hidden sm:inline">Đăng nhập</span>
                    </Button>
                  </Link>
                )}
              </div>

              {/* Wishlist */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Heart
                      className={`w-5 h-5 ${favorites.length > 0 ? "fill-red-500 text-red-500" : "text-gray-600"}`}
                    />
                    {favorites.length > 0 && (
                      <Badge className="absolute -top-1 -right-1 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {favorites.length}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
                  <div className="p-4">
                    <h3
                      className={`font-semibold mb-3 ${
                        favorites.length > 0 ? "text-red-500" : "text-white"
                      }`}
                    >
                      Sản phẩm yêu thích
                    </h3>
                    {favorites.length === 0 ? (
                      <div className="text-center py-8">
                        <Heart className="w-12 h-12  mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">Chưa có sản phẩm yêu thích</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {getFavoriteProducts().map((product) => (
                          <div
                            onClick={() => router.push(`/product/${product.id}`)}
                            key={product.id}
                            className="flex items-center space-x-3 p-2 bg-gray-50 hover:bg-gray-200 rounded-lg"
                          >
                            <ImageFallback
                              src={product.thumbnail || "/placeholder.svg"}
                              alt={product.title}
                              width={50}
                              height={50}
                              className="w-12 h-12 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                {product.title}
                              </h4>
                              <p className="text-sm text-red-600 font-semibold">
                                {formatPrice(product.price * (1 - product.discount / 100))}₫
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFromFavorites(product.id);
                              }}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-black"
                onClick={() => {
                  if (!isAuthenticated) {
                    openLoginDialog();
                    return;
                  }
                  router.push("/cart");
                }}
              >
                <ShoppingCart className="w-5 h-5" />
                {totalCartItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {totalCartItems}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {showMobileSearch && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm bg-black/30 lg:hidden">
          <div
            className="bg-white rounded-b-xl shadow-md flex flex-col w-full max-h-screen"
            ref={(node) => {
              if (!node) return;
              const handleClickOutside = (e: MouseEvent) => {
                if (!node.contains(e.target as Node)) {
                  setShowMobileSearch(false);
                }
              };
              document.addEventListener("mousedown", handleClickOutside);
              return () => document.removeEventListener("mousedown", handleClickOutside);
            }}
          >
            {/* Header */}
            <div className="flex items-center p-4 border-b bg-white">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowMobileSearch(false)}
                className="mr-3 text-black"
              >
                <X className="w-5 h-5" />
              </Button>
              <form onSubmit={handleSearchSubmit} className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    ref={mobileInputRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm sản phẩm..."
                    className="pl-10 pr-10"
                    autoComplete="off"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Suggestions */}
            <div className="flex-1 overflow-y-auto bg-white">
              <SearchSuggestions
                query={searchQuery}
                isVisible={true}
                onClose={() => setShowMobileSearch(false)}
                onSelectSuggestion={(suggestion: string) => {
                  setSearchQuery(suggestion);
                }}
                isMobile={true}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
