"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { capitalizeFirstLetter } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
}

interface Brand {
  id: string;
  name: string;
}

interface NavigationProps {
  categories: Category[];
  brands: Brand[];
}

export default function Navigation({ categories, brands }: NavigationProps) {
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isBrandOpen, setIsBrandOpen] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentCategory = searchParams.get("category") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";

  const handleSelect = (key: "category" | "brand", value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    router.push(`/?${params.toString()}`);
    if (key === "category") setIsCategoryOpen(false);
    if (key === "brand") setIsBrandOpen(false);
  };

  return (
    <nav className="lg:block bg-black text-white relative">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-4 h-12">
          {/* Category Dropdown */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-blue-700 cursor-pointer"
              onClick={() => setIsCategoryOpen(!isCategoryOpen)}
            >
              <Menu className="w-4 h-4 mr-2" />
              Danh mục
              <ChevronDown
                className={`w-4 h-4 ml-2 transition-transform ${isCategoryOpen ? "rotate-180" : ""}`}
              />
            </Button>

            {isCategoryOpen && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border z-50">
                <div className="py-2">
                  <button
                    onClick={() => handleSelect("category", "")}
                    className={`block w-full text-left px-4 py-2 text-sm ${
                      currentCategory === ""
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                    } transition-colors`}
                  >
                    Tất cả sản phẩm
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleSelect("category", category.name)}
                      className={`block w-full text-left px-4 py-2 text-sm ${
                        currentCategory === category.name
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                      } transition-colors`}
                    >
                      {capitalizeFirstLetter(category.name)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Brand Dropdown */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-blue-700 cursor-pointer"
              onClick={() => setIsBrandOpen(!isBrandOpen)}
            >
              <Menu className="w-4 h-4 mr-2" />
              Thương hiệu
              <ChevronDown
                className={`w-4 h-4 ml-2 transition-transform ${isBrandOpen ? "rotate-180" : ""}`}
              />
            </Button>

            {isBrandOpen && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border z-50">
                <div className="py-2">
                  <button
                    onClick={() => handleSelect("brand", "")}
                    className={`block w-full text-left px-4 py-2 text-sm ${
                      currentBrand === ""
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                    } transition-colors`}
                  >
                    Tất cả thương hiệu
                  </button>
                  {brands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => handleSelect("brand", brand.name)}
                      className={`block w-full text-left px-4 py-2 text-sm ${
                        currentBrand === brand.name
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                      } transition-colors`}
                    >
                      {capitalizeFirstLetter(brand.name)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Static Links */}
          <div className="hidden md:flex space-x-6 ml-auto mr-auto gap-10">
            <a href="/" className="hover:text-blue-200 transition-colors cursor-pointer p-6">
              Trang chủ
            </a>
            <a
              href="/promotion"
              className="hover:text-blue-200 transition-colors cursor-pointer p-6"
            >
              Khuyến mãi
            </a>
            <a href="/contact" className="hover:text-blue-200 transition-colors cursor-pointer p-6">
              Liên hệ
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
