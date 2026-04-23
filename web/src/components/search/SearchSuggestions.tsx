"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/use-debounce";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import ImageFallback from "@/components/ImageFallBack";

interface SearchSuggestionsProps {
  query: string;
  isVisible: boolean;
  onClose: () => void;
  onSelectSuggestion: (suggestion: string) => void;
  isMobile?: boolean;
}

export default function SearchSuggestions({
  query,
  isVisible,
  onClose,
  onSelectSuggestion,
  isMobile = false
}: SearchSuggestionsProps) {
  const trpc = useTRPC();
  const debouncedQuery = useDebouncedValue(query, 300);
  const [keywordSuggestions, setKeywordSuggestions] = useState<string[]>([]);

  const { data: productData } = useQuery(
    trpc.product.list.queryOptions(
      {
        condition: { keyword: debouncedQuery, status: "ACTIVE" },
        paging: { page: 1, limit: 5 }
      },
      {
        enabled: debouncedQuery.trim().length > 0
      }
    )
  );

  const productSuggestions =
    productData?.data.map((p) => ({
      id: p.id,
      title: p.title,
      thumbnail: p.thumbnail,
      price: p.price * (1 - p.discount / 100)
    })) ?? [];

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setKeywordSuggestions([]);
      return;
    }

    const popularKeywords = ["camera", "laptop", "asus", "lenovo", "hp", "imou", "tp-link"];
    const filteredKeywords = popularKeywords.filter((k) =>
      k.toLowerCase().includes(debouncedQuery.toLowerCase())
    );

    setKeywordSuggestions(filteredKeywords);
  }, [debouncedQuery]);

  const shouldShow = isVisible && query.trim().length > 0;

  if (!shouldShow) return null;

  // Mobile version - no absolute positioning, full width
  if (isMobile) {
    return (
      <div className="w-full bg-white text-sm">
        <div className="p-4">
          {/* Keyword Suggestions */}
          {keywordSuggestions.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center space-x-2 mb-3">
                <Search className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Gợi ý tìm kiếm</span>
              </div>
              <div className="space-y-2">
                {keywordSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      onSelectSuggestion(suggestion);
                      onClose();
                    }}
                    className="
                      block w-full text-left px-4 py-3 text-gray-600 
                      hover:bg-gray-50 rounded-lg transition-colors
                      border border-gray-100
                    "
                  >
                    <div className="flex items-center space-x-2">
                      <Search className="w-4 h-4 text-gray-400" />
                      <span>{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Product Suggestions */}
          {productSuggestions.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center space-x-2 mb-3">
                <TrendingUp className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Sản phẩm đề xuất</span>
              </div>
              <div className="space-y-3">
                {productSuggestions.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    onClick={onClose}
                    className="
                      flex items-center space-x-3 p-3 
                      hover:bg-gray-50 rounded-lg transition-colors
                      border border-gray-100
                    "
                  >
                    <ImageFallback
                      src={product.thumbnail ?? "/placeholder.svg"}
                      alt={product.title}
                      width={48}
                      height={48}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate text-sm">
                        {product.title}
                      </div>
                      <div className="text-sm text-red-600 font-semibold">
                        {formatPrice(product.price)}₫
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* No Suggestions */}
          {debouncedQuery.trim() &&
            keywordSuggestions.length === 0 &&
            productSuggestions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>Không tìm thấy gợi ý nào</p>
              </div>
            )}
        </div>
      </div>
    );
  }

  // Desktop version - absolute positioned dropdown
  return (
    <div
      className="
        absolute inset-x-0 top-full mt-1 
        bg-white border border-gray-200 rounded-lg shadow-lg 
        z-50 max-h-96 overflow-y-auto text-sm
      "
    >
      <div className="p-4">
        {/* Keyword Suggestions */}
        {keywordSuggestions.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Search className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Gợi ý tìm kiếm</span>
            </div>
            <div className="space-y-1">
              {keywordSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => onSelectSuggestion(suggestion)}
                  onMouseDown={(e) => e.preventDefault()} // prevent losing focus
                  className="
                    block w-full text-left px-3 py-2 text-gray-600 
                    hover:bg-gray-50 rounded-md transition-colors
                  "
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Product Suggestions */}
        {productSuggestions.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Sản phẩm đề xuất</span>
            </div>
            <div className="space-y-2">
              {productSuggestions.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  onClick={onClose}
                  onMouseDown={(e) => e.preventDefault()} // prevent losing focus
                  className="
                    flex items-center space-x-3 p-2 
                    hover:bg-gray-50 rounded-lg transition-colors
                  "
                >
                  <ImageFallback
                    src={product.thumbnail ?? "/placeholder.svg"}
                    alt={product.title}
                    width={40}
                    height={40}
                    className="w-10 h-10 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate">{product.title}</div>
                    <div className="text-xs text-red-600 font-semibold">
                      {formatPrice(product.price)}₫
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* No Suggestions */}
        {debouncedQuery.trim() &&
          keywordSuggestions.length === 0 &&
          productSuggestions.length === 0 && (
            <div className="text-center py-4 text-gray-500">Không tìm thấy gợi ý nào</div>
          )}
      </div>
    </div>
  );
}
