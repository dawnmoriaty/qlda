"use client";

import { useState, useEffect, Suspense } from "react";
import Navigation from "@/components/navigation";
import Pagination from "@/components/pagination";
import { useCartStore } from "@/stores/cartStore";
import { useFavoritesStore } from "@/stores/favoritesStore";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/product/ProductCard";
import { useUIStore } from "@/stores/uiStore";
import BannerSlider from "@/components/BannerSlider";
import Sidebar from "@/components/Sidebar";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";

export default function Component() {
  const trpc = useTRPC();
  const router = useRouter();

  const { addToCart } = useCartStore();
  const { openLoginDialog } = useUIStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const { isAuthenticated } = useAuthStore();
  const searchParams = useSearchParams();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);
  const [selectedBrandId, setSelectedBrandId] = useState<string | undefined>(undefined);

  const productsPerPage = 12;
  const currentPage = parseInt(searchParams.get("page") ?? "1", 10);

  const keyword = searchParams.get("search") ?? "";
  const categoryParam = searchParams.get("category") ?? "";
  const brandParam = searchParams.get("brand") ?? "";
  const sortByParam = searchParams.get("sortby") ?? "default";
  const [sortBy, setSortBy] = useState(sortByParam);

  const categoryQuery = useQuery(trpc.category.list.queryOptions({ condition: {}, paging: {} }));
  const categories = categoryQuery.data?.data || [];

  const brandQuery = useQuery(trpc.brand.list.queryOptions({ condition: {}, paging: {} }));
  const brands = brandQuery.data?.data || [];

  function buildOrderedQueryString(searchParams: URLSearchParams, order: string[]): string {
    const orderedParams = new URLSearchParams();
    for (const key of order) {
      const value = searchParams.get(key);
      if (value !== null && value !== "") {
        orderedParams.set(key, value);
      }
    }
    return orderedParams.toString();
  }

  useEffect(() => {
    if (categories.length === 0 || brands.length === 0) return;

    const params = new URLSearchParams(searchParams.toString());

    let newSelectedCategoryId: string | undefined = undefined;
    let newSelectedBrandId: string | undefined = undefined;

    if (categoryParam !== "") {
      const matchedCategory = categories.find(
        (cat) => cat.name.toLowerCase() === categoryParam.toLowerCase()
      );
      if (matchedCategory) {
        newSelectedCategoryId = matchedCategory.id;
      } else {
        router.push("/");
        return;
      }
    }

    if (brandParam !== "") {
      const matchedBrand = brands.find(
        (brand) => brand.name.toLowerCase() === brandParam.toLowerCase()
      );
      if (matchedBrand) {
        newSelectedBrandId = matchedBrand.id;
      } else {
        router.push("/");
        return;
      }
    }

    setSelectedCategoryId(newSelectedCategoryId);
    setSelectedBrandId(newSelectedBrandId);

    if (sortBy && sortBy !== "default") {
      params.set("sortby", sortBy);
    } else {
      params.delete("sortby");
    }
    if (keyword && keyword !== "") {
      params.set("search", keyword);
    } else {
      params.delete("search");
    }
    params.set("page", "1");

    const paramOrder = ["category", "brand", "sortby", "search", "page"];
    const orderedQueryString = buildOrderedQueryString(params, paramOrder);

    const newUrl = `/?${orderedQueryString}`;
    if (newUrl !== window.location.pathname + window.location.search) {
      router.push(newUrl);
    }
  }, [categories, brands, sortBy, keyword, categoryParam, brandParam]);

  let sort: "price" | "createdAt" | "title" | "discount" = "createdAt";
  let order: "asc" | "desc" = "desc";

  if (sortBy === "price-low") {
    sort = "price";
    order = "asc";
  } else if (sortBy === "price-high") {
    sort = "price";
    order = "desc";
  } else if (sortBy === "newest") {
    sort = "createdAt";
    order = "desc";
  } else if (sortBy === "oldest") {
    sort = "createdAt";
    order = "asc";
  } else if (sortBy === "most-discount") {
    sort = "discount";
    order = "desc";
  }

  const productQuery = useQuery(
    trpc.product.list.queryOptions({
      condition: {
        categoryId: selectedCategoryId,
        brandId: selectedBrandId,
        keyword,
        status: "ACTIVE"
      },
      paging: {
        page: currentPage,
        limit: productsPerPage,
        sort,
        order
      }
    })
  );

  const currentProducts = productQuery.data?.data ?? [];
  const totalProducts = productQuery.data?.total ?? 0;
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  const [currentSlide, setCurrentSlide] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const bannerSlides = [
    {
      id: 1,
      title: "Siêu sale công nghệ",
      subtitle: "Giảm giá lên đến 50% cho camera và laptop",
      buttonText: "Mua ngay",
      gradient: "from-blue-600 to-purple-600",
      image: "/img/slider-dientu-Photoroom.jpg"
    },
    {
      id: 2,
      title: "Black Friday 2024",
      subtitle: "Ưu đãi khủng - Giảm đến 70% tất cả sản phẩm",
      buttonText: "Khám phá ngay",
      gradient: "from-red-600 to-pink-600",
      image: "/img/slider-blackfriday.jfif"
    },
    {
      id: 3,
      title: "Laptop Gaming Hot",
      subtitle: "Trải nghiệm gaming đỉnh cao với giá ưu đãi",
      buttonText: "Xem chi tiết",
      gradient: "from-green-600 to-teal-600",
      image: "/img/slider-laptop.jfif"
    },
    {
      id: 4,
      title: "Camera chuyên nghiệp",
      subtitle: "Bắt trọn khoảnh khắc đẹp với camera cao cấp",
      buttonText: "Tìm hiểu thêm",
      gradient: "from-orange-600 to-yellow-600",
      image: "/img/camera-quan-sat-Photoroom.jpg"
    }
  ];

  // const featuredProducts = [
  //   {
  //     name: "Camera IP 360 Độ 5MP IMOU Rex 2D GK2DP - Giảm 38%",
  //     href: "/product/f9670b93-665b-41bf-8a74-79f31e1f461a"
  //   },
  //   {
  //     name: "Lenovo Gaming Legion 5 16IRX9 i7 14650HX (83DG0051VN) - Cân Game Mượt",
  //     href: "/product/e0c9a8d4-ab9a-4a14-a64b-7c08af9bd3ba"
  //   }
  // ];

  type Product = {
    id: string;
    title: string;
    price: number;
    discount: number;
    categoryId: string;
    thumbnail?: string;
  };

  const handleAddToCart = (product: Product) => {
    if (!isAuthenticated) {
      openLoginDialog();
      return;
    }
    addToCart(product.id);
    toast.message("✅ Đã thêm vào giỏ hàng", {
      description: product.title,
      duration: 3000
    });
  };
  const { items } = useCartStore();

  useEffect(() => {
    console.log("Cart Store Items:", items);
  }, [items]);

  const handleBuyNow = (product: Product) => {
    if (!isAuthenticated) {
      openLoginDialog();
      return;
    }
    addToCart(product.id);
    router.push("/cart");
  };

  const handleToggleFavorite = (productId: string) => {
    // if (!isAuthenticated) {
    //   openLoginDialog();
    //   return;
    // }
    toggleFavorite(productId);
    const product = currentProducts.find((p) => p.id === productId);
    const isAdded = isFavorite(productId);
    toast.message(isAdded ? "❤️ Đã thêm vào yêu thích" : "💔 Đã xóa khỏi yêu thích", {
      description: product?.title ?? "Sản phẩm",
      duration: 2000
    });
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`/?${params.toString()}`);
  };

  const displayCategoryLabel =
    selectedCategoryId === undefined
      ? "Tất cả sản phẩm"
      : categories.find((c) => c.id === selectedCategoryId)?.name || "Danh mục không xác định";

  const displayBrandLabel =
    selectedCategoryId === undefined
      ? "Tất cả thương hiệu"
      : brands.find((c) => c.id === selectedBrandId)?.name || "Danh mục không xác định";

  return (
    <div className="min-h-screen bg-gray-200">
      <Navigation categories={categories} brands={brands} />

      <div className="container mx-auto px-4 py-6">
        <BannerSlider slides={bannerSlides} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 p-4 rounded-lg border ">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Sản phẩm</h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              <span className="font-medium">{totalProducts}</span> sản phẩm
              {keyword && (
                <span>
                  {' chứa từ khóa "'}
                  <span className="font-medium text-gray-800">{keyword}</span>
                  {'"'}
                </span>
              )}
              {selectedCategoryId && (
                <span>
                  {' thuộc danh mục "'}
                  <span className="font-medium text-gray-800">{displayCategoryLabel}</span>
                  {'"'}
                </span>
              )}
              {selectedBrandId && (
                <span>
                  {' của thương hiệu "'}
                  <span className="font-medium text-gray-800">{displayBrandLabel}</span>
                  {'"'}
                </span>
              )}
            </p>
          </div>

          <div className="flex-shrink-0 w-full sm:w-auto">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48 h-10 border border-gray-300 rounded-md px-3 py-2 text-sm   focus:ring-2 focus:ring-blue-500 transition-colors">
                <SelectValue placeholder="Mặc định" />
              </SelectTrigger>
              <SelectContent className="border border-gray-200 shadow-lg rounded-md min-w-[12rem]">
                <SelectItem
                  value="default"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Mặc định
                </SelectItem>
                <SelectItem
                  value="price-low"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Giá thấp đến cao
                </SelectItem>
                <SelectItem
                  value="price-high"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Giá cao đến thấp
                </SelectItem>
                <SelectItem
                  value="newest"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Mới nhất
                </SelectItem>
                <SelectItem
                  value="oldest"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Cũ nhất
                </SelectItem>
                <SelectItem
                  value="most-discount"
                  className="text-sm py-2 px-3 hover:bg-gray-50 [&>span:first-child]:hidden"
                >
                  Giảm giá nhiều nhất
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Sidebar />

            <div className="lg:col-span-3">
              {productQuery.isLoading ? (
                <p>Đang tải sản phẩm...</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {currentProducts.map((product) => {
                      const category = categories.find((c) => c.id === product.categoryId);
                      return (
                        <ProductCard
                          key={product.id}
                          product={product}
                          categoryName={category?.name}
                          isFavorite={isFavorite}
                          handleToggleFavorite={handleToggleFavorite}
                          handleAddToCart={handleAddToCart}
                          handleBuyNow={handleBuyNow}
                        />
                      );
                    })}
                  </div>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
