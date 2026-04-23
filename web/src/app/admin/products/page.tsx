"use client";

import { columns } from "@/app/admin/products/columns";
import { DataTable } from "@/components/admin/data-table";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { capitalizeFirstLetter } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter, X } from "lucide-react";

type ProductFilterCondition = {
  status?: "ACTIVE" | "INACTIVE" | "DELETED";
  categoryId?: string;
  brandId?: string;
  keyword?: string;
  sku?: string;
};

export default function Page() {
  const trpc = useTRPC();
  const router = useRouter();
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [condition, setCondition] = useState<ProductFilterCondition>({
    status: undefined,
    categoryId: undefined,
    brandId: undefined,
    keyword: "",
    sku: ""
  });

  const deferredKeyword = useDeferredValue(condition.keyword?.trim() ?? "");
  const deferredSku = useDeferredValue(condition.sku?.trim() ?? "");

  const filterInput = {
    status: condition.status || undefined,
    categoryId: condition.categoryId || undefined,
    brandId: condition.brandId || undefined,
    keyword: deferredKeyword || undefined,
    sku: deferredSku || undefined
  };

  const { data: categories } = useQuery(
    trpc.category.list.queryOptions({
      condition: {},
      paging: { page: 1, limit: 100 }
    })
  );

  const { data: brands } = useQuery(
    trpc.brand.list.queryOptions({
      condition: {},
      paging: { page: 1, limit: 100 }
    })
  );

  const { data, isLoading } = useQuery(
    trpc.product.list.queryOptions({
      condition: filterInput,
      paging: { page: pageIndex + 1, limit: pageSize }
    })
  );

  const total = data?.total ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <main className="flex-grow container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between m-4 gap-4">
          <h3 className="text-2xl font-semibold tracking-tight whitespace-nowrap">
            Quản lý sản phẩm
          </h3>

          <div className="flex flex-wrap items-center gap-2 lg:gap-3">
            <Input
              placeholder="Tìm theo mã sản phẩm..."
              value={condition.sku ?? ""}
              onChange={(e) => setCondition((c) => ({ ...c, sku: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setPageIndex(0);
                }
              }}
              className="w-full sm:w-[180px] lg:w-[200px] bg-white border-gray-300"
            />

            <Input
              placeholder="Tìm theo từ khóa..."
              value={condition.keyword ?? ""}
              onChange={(e) => setCondition((c) => ({ ...c, keyword: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setPageIndex(0);
                }
              }}
              className="w-full sm:w-[180px] lg:w-[200px] bg-white border-gray-300"
            />

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-white border-gray-300 hover:bg-gray-50 hover:text-gray-400"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Bộ lọc
                  {(condition.status || condition.categoryId || condition.brandId) && (
                    <span className="ml-2 bg-black text-white text-xs rounded-full px-2 py-0.5">
                      {
                        [condition.status, condition.categoryId, condition.brandId].filter(Boolean)
                          .length
                      }
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 bg-white border-gray-200 text-black" align="end">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Bộ lọc nâng cao</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPageIndex(0);
                        setCondition((c) => ({
                          ...c,
                          status: undefined,
                          categoryId: undefined,
                          brandId: undefined
                        }));
                      }}
                      className="h-8 px-2 text-gray-500 hover:text-gray-700"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Xóa bộ lọc
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Trạng thái
                      </label>
                      <Select
                        value={condition.status ?? "_ALL_"}
                        onValueChange={(value) => {
                          setPageIndex(0);
                          setCondition((c) => ({
                            ...c,
                            status:
                              value === "_ALL_"
                                ? undefined
                                : (value as ProductFilterCondition["status"])
                          }));
                        }}
                      >
                        <SelectTrigger className="w-full bg-white border-gray-300">
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent className="bg-white text-black border-gray-200">
                          <SelectItem value="_ALL_">Tất cả</SelectItem>
                          <SelectItem value="ACTIVE">Đang bán</SelectItem>
                          <SelectItem value="INACTIVE">Ngưng bán</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Danh mục
                      </label>
                      <Select
                        value={condition.categoryId ?? "_ALL_"}
                        onValueChange={(value) => {
                          setPageIndex(0);
                          setCondition((c) => ({
                            ...c,
                            categoryId: value === "_ALL_" ? undefined : value
                          }));
                        }}
                      >
                        <SelectTrigger className="w-full bg-white border-gray-300">
                          <SelectValue placeholder="Chọn danh mục" />
                        </SelectTrigger>
                        <SelectContent className="bg-white text-black border-gray-200">
                          <SelectItem value="_ALL_">Tất cả danh mục</SelectItem>
                          {categories?.data.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {capitalizeFirstLetter(cat.name)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Thương hiệu
                      </label>
                      <Select
                        value={condition.brandId ?? "_ALL_"}
                        onValueChange={(value) => {
                          setPageIndex(0);
                          setCondition((c) => ({
                            ...c,
                            brandId: value === "_ALL_" ? undefined : value
                          }));
                        }}
                      >
                        <SelectTrigger className="w-full bg-white border-gray-300">
                          <SelectValue placeholder="Chọn thương hiệu" />
                        </SelectTrigger>
                        <SelectContent className="bg-white text-black border-gray-200">
                          <SelectItem value="_ALL_">Tất cả thương hiệu</SelectItem>
                          {brands?.data.map((brand) => (
                            <SelectItem key={brand.id} value={brand.id}>
                              {capitalizeFirstLetter(brand.name)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              onClick={() => router.push("/admin/products/create")}
              className="w-full sm:w-auto bg-black text-white hover:bg-black/80 whitespace-nowrap"
            >
              + Thêm sản phẩm
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-0 flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageCount={Math.ceil(total / pageSize)}
            setPageIndex={setPageIndex}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
}
