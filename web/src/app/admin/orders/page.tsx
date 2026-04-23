"use client";

import { columns } from "@/app/admin/orders/columns";
import { DataTable } from "@/components/admin/data-table";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type OrderFilterCondition = {
  status?: "PENDING" | "PAID" | "CANCELLED" | "SHIPPED" | "DELIVERED";
  userId?: string;
};

export default function Page() {
  const trpc = useTRPC();
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [condition, setCondition] = useState<OrderFilterCondition>({
    status: undefined
  });

  const { data, isLoading } = useQuery(
    trpc.order.list.queryOptions({
      condition,
      paging: { page: pageIndex + 1, limit: pageSize }
    })
  );

  const total = data?.total ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <main className="flex-grow container mx-auto px-4 py-4">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h3 className="text-2xl font-semibold tracking-tight">Quản lý đơn hàng</h3>

          {/* Filter Section */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            {/* User ID Filter */}
            <Input
              placeholder="Lọc theo id tài khoản..."
              value={condition.userId ?? ""}
              onChange={(e) => {
                setPageIndex(0);
                const value = e.target.value.trim();
                setCondition((c) => ({
                  ...c,
                  userId: value === "" ? undefined : value
                }));
              }}
              className="w-full sm:w-[220px] bg-white border-gray-300"
            />

            {/* Status Filter */}
            <Select
              value={condition.status ?? "_ALL_"}
              onValueChange={(value) => {
                setPageIndex(0);
                setCondition((c) => ({
                  ...c,
                  status: value === "_ALL_" ? undefined : (value as OrderFilterCondition["status"])
                }));
              }}
            >
              <SelectTrigger className="w-full sm:w-[200px] bg-white border-gray-300">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent className="bg-white text-black border-gray-200">
                <SelectItem value="_ALL_">Tất cả</SelectItem>
                <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
                <SelectItem value="PAID">Đã thanh toán</SelectItem>
                <SelectItem value="CANCELLED">Đã hủy</SelectItem>
                <SelectItem value="SHIPPED">Đã gửi hàng</SelectItem>
                <SelectItem value="DELIVERED">Đã giao</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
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
        </div>
      </main>
    </div>
  );
}
