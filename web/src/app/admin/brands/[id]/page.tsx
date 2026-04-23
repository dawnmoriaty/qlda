"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Textarea } from "@/components/ui/textarea";

const brandSchema = z.object({
  name: z.string().min(1, "Tên thương hiệu không được bỏ trống"),
  description: z.string().optional()
});

type BrandForm = z.infer<typeof brandSchema>;

export default function BrandDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: brand, isLoading } = useQuery(trpc.brand.getById.queryOptions({ id }));

  const [form, setForm] = useState<BrandForm>({
    name: "",
    description: ""
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BrandForm, string>>>({});

  const updateMutation = useMutation(
    trpc.brand.update.mutationOptions({
      onSuccess: async () => {
        toast.success("Cập nhật thương hiệu thành công");
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: trpc.brand.getById.queryKey({ id }) }),
          queryClient.invalidateQueries({ queryKey: trpc.brand.list.queryKey() })
        ]);
      }
    })
  );

  useEffect(() => {
    if (brand) {
      setForm({
        name: brand.name,
        description: brand.description ?? ""
      });
    }
  }, [brand]);

  const handleChange = <T extends keyof BrandForm>(field: T, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    const parseResult = brandSchema.safeParse(form);
    if (!parseResult.success) {
      const fieldErrors: Partial<Record<keyof BrandForm, string>> = {};
      parseResult.error.errors.forEach((err) => {
        const field = err.path[0] as keyof BrandForm;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error("Có lỗi xảy ra", { description: "Vui lòng kiểm tra các trường." });
      return;
    }
    setErrors({});
    await updateMutation.mutateAsync({ id, ...form });
  };

  if (isLoading || !brand) {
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
        <h3 className="text-2xl font-semibold tracking-tight text-black">Quản lý thương hiệu</h3>
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/brands")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Trở về danh sách
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-black">Chỉnh sửa thương hiệu</CardTitle>
          <CardDescription>Cập nhật thông tin chi tiết thương hiệu.</CardDescription>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-black">Tên thương hiệu</Label>
            <Input
              placeholder="Nhập tên thương hiệu..."
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-1">
            <Label className="text-black">Mô tả</Label>
            <Textarea
              placeholder="Nhập mô tả thương hiệu..."
              value={form.description ?? ""}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
