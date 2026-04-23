"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const brandSchema = z.object({
  name: z.string().min(1, "Tên thương hiệu không được bỏ trống"),
  description: z.string().optional()
});

type BrandForm = z.infer<typeof brandSchema>;

export default function BrandCreatePage() {
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<BrandForm>({ name: "", description: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof BrandForm, string>>>({});

  const createMutation = useMutation(
    trpc.brand.create.mutationOptions({
      onSuccess: async () => {
        toast.success("Tạo thương hiệu thành công");
        await queryClient.invalidateQueries(trpc.brand.list.queryFilter());
        router.push("/admin/brands");
      },
      onError: (error) => {
        toast.error("Tạo thương hiệu thất bại", { description: error.message });
      }
    })
  );

  const handleChange = <T extends keyof BrandForm>(field: T, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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
      toast.error("Vui lòng kiểm tra các trường.");
      return;
    }

    setErrors({});
    await createMutation.mutateAsync(form);
  };

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-semibold tracking-tight text-black">Tạo thương hiệu</h3>
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/brands")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Trở về danh sách
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-black">Thêm thương hiệu mới</CardTitle>
          <CardDescription>Nhập tên và mô tả thương hiệu cần thêm.</CardDescription>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Đang lưu..." : "Tạo thương hiệu"}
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
              placeholder="Nhập mô tả (tuỳ chọn)..."
              value={form.description ?? ""}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
