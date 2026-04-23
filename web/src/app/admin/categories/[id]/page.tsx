"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Textarea } from "@/components/ui/textarea";

const categorySchema = z.object({
  name: z.string().min(1, "Tên danh mục không được bỏ trống"),
  description: z.string().optional()
});

type CategoryForm = z.infer<typeof categorySchema>;

export default function CategoryDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: category, isLoading } = useQuery(trpc.category.getById.queryOptions({ id }));

  const [form, setForm] = useState<CategoryForm>({
    name: "",
    description: ""
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CategoryForm, string>>>({});

  const updateMutation = useMutation(
    trpc.category.update.mutationOptions({
      onSuccess: async () => {
        toast.success("Cập nhật danh mục thành công");
        await Promise.all([
          queryClient.invalidateQueries(trpc.category.getById.queryFilter({ id: id })),
          queryClient.invalidateQueries(trpc.category.list.queryFilter())
        ]);
      }
    })
  );

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        description: category.description ?? ""
      });
    }
  }, [category]);

  const handleChange = <T extends keyof CategoryForm>(field: T, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    const parseResult = categorySchema.safeParse(form);
    if (!parseResult.success) {
      const fieldErrors: Partial<Record<keyof CategoryForm, string>> = {};
      parseResult.error.errors.forEach((err) => {
        const field = err.path[0] as keyof CategoryForm;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error("Có lỗi xảy ra", { description: "Vui lòng kiểm tra các trường." });
      return;
    }
    setErrors({});
    await updateMutation.mutateAsync({ id, ...form });
  };

  if (isLoading || !category) {
    return (
      <div className="max-w-2xl mx-auto py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-semibold tracking-tight text-black">Quản lý danh mục</h3>
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/categories")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Trở về danh sách
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-black">Chỉnh sửa danh mục</CardTitle>
          <CardDescription>Cập nhật thông tin chi tiết danh mục.</CardDescription>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-black">Tên danh mục</Label>
            <Input
              placeholder="Nhập tên danh mục..."
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-1">
            <Label className="text-black">Mô tả</Label>
            <Textarea
              placeholder="Nhập mô tả danh mục..."
              value={form.description ?? ""}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
