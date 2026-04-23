"use client";

import { columns } from "@/app/admin/users/columns";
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

type UserFilterCondition = {
  status?: "ACTIVE" | "INACTIVE";
  role?: "ADMIN" | "CUSTOMER";
  keyword?: string;
};

export default function Page() {
  const trpc = useTRPC();
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [condition, setCondition] = useState<UserFilterCondition>({
    status: undefined,
    role: undefined,
    keyword: undefined
  });

  const { data, isLoading } = useQuery(
    trpc.user.list.queryOptions({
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
          <h3 className="text-2xl font-semibold tracking-tight">Quản lý người dùng</h3>

          {/* Filter Section */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            {/* Email Filter */}
            <Input
              placeholder="Tìm kiếm email..."
              value={condition.keyword ?? ""}
              onChange={(e) => {
                setPageIndex(0);
                setCondition((c) => ({
                  ...c,
                  keyword: e.target.value || undefined
                }));
              }}
              className="w-full sm:w-[200px] bg-white border-gray-300"
            />

            {/* Status Filter */}
            <Select
              value={condition.status ?? "_ALL_"}
              onValueChange={(value) => {
                setPageIndex(0);
                setCondition((c) => ({
                  ...c,
                  status: value === "_ALL_" ? undefined : (value as UserFilterCondition["status"])
                }));
              }}
            >
              <SelectTrigger className="w-full sm:w-[160px] bg-white border-gray-300">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent className="bg-white text-black border-gray-200">
                <SelectItem value="_ALL_">Tất cả</SelectItem>
                <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                <SelectItem value="INACTIVE">Ngưng hoạt động</SelectItem>
              </SelectContent>
            </Select>

            {/* Role Filter */}
            <Select
              value={condition.role ?? "_ALL_"}
              onValueChange={(value) => {
                setPageIndex(0);
                setCondition((c) => ({
                  ...c,
                  role: value === "_ALL_" ? undefined : (value as UserFilterCondition["role"])
                }));
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px] bg-white border-gray-300">
                <SelectValue placeholder="Vai trò" />
              </SelectTrigger>
              <SelectContent className="bg-white text-black border-gray-200">
                <SelectItem value="_ALL_">Tất cả vai trò</SelectItem>
                <SelectItem value="ADMIN">Quản trị viên</SelectItem>
                <SelectItem value="CUSTOMER">Khách hàng</SelectItem>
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
