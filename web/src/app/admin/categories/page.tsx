"use client";

import { columns } from "@/app/admin/categories/columns";
import { DataTable } from "@/components/admin/data-table";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { useState, useDeferredValue } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Page() {
  const trpc = useTRPC();
  const router = useRouter();
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [searchName, setSearchName] = useState("");

  // Smooth filtering while typing
  const deferredSearchName = useDeferredValue(searchName.trim());

  const { data: { data: categories = [], total = 0 } = {}, isLoading } = useQuery(
    trpc.category.list.queryOptions({
      condition: deferredSearchName ? { name: deferredSearchName } : {},
      paging: { page: pageIndex + 1, limit: pageSize }
    })
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <main className="flex-grow container mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h3 className="text-2xl font-semibold tracking-tight">Quản lý danh mục</h3>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
            <Input
              placeholder="Tìm kiếm theo tên danh mục..."
              value={searchName}
              onChange={(e) => {
                setPageIndex(0); // reset to first page when filtering
                setSearchName(e.target.value);
              }}
              className="w-full sm:w-[240px] bg-white border-gray-300"
            />
            <Button
              onClick={() => router.push("/admin/categories/create")}
              className="bg-black text-white hover:bg-black/80 whitespace-nowrap"
            >
              + Thêm danh mục
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <DataTable
              columns={columns}
              data={categories}
              pageIndex={pageIndex}
              pageSize={pageSize}
              pageCount={Math.ceil(total / pageSize)}
              setPageIndex={setPageIndex}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
