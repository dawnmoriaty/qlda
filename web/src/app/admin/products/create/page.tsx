"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { Trash, ArrowLeft } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

const productSchema = z.object({
  sku: z.string().min(1, "SKU không được bỏ trống"),
  title: z.string().min(1, "Tên sản phẩm không được bỏ trống"),
  price: z.coerce.number().min(0, "Giá không hợp lệ"),
  discount: z.coerce.number().min(0, "Giảm giá không hợp lệ"),
  stockQuantity: z.coerce.number().min(0, "Số lượng tồn kho không hợp lệ"),
  status: z.enum(["ACTIVE", "INACTIVE", "DELETED"]),
  categoryId: z.string().min(1, "Danh mục không được bỏ trống"),
  brandId: z.string().min(1, "Thương hiệu không được bỏ trống"),
  description: z.string().optional(),
  configuration: z.record(z.string())
});

type ProductForm = z.infer<typeof productSchema>;

export default function ProductCreatePage() {
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: categoryResult, isLoading: isCategoryLoading } = useQuery(
    trpc.category.list.queryOptions({ condition: {}, paging: {} })
  );
  const categories = categoryResult?.data ?? [];

  const { data: brandResult, isLoading: isBrandLoading } = useQuery(
    trpc.brand.list.queryOptions({ condition: {}, paging: {} })
  );
  const brands = brandResult?.data ?? [];

  const [form, setForm] = useState<ProductForm>({
    sku: "",
    title: "",
    price: 0,
    discount: 0,
    stockQuantity: 0,
    status: "ACTIVE",
    categoryId: "",
    brandId: "",
    description: "",
    configuration: {}
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ProductForm, string>>>({});

  const createMutation = useMutation(
    trpc.product.create.mutationOptions({
      onSuccess: async () => {
        toast.success("Tạo sản phẩm thành công");
        await queryClient.invalidateQueries(trpc.product.list.queryFilter());
        router.push("/admin/products");
      }
    })
  );

  const handleChange = <T extends keyof ProductForm>(field: T, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]:
        field === "price" || field === "discount" || field === "stockQuantity"
          ? Number(value)
          : value
    }));
  };

  const handleConfigKeyChange = (oldKey: string, newKey: string) => {
    setForm((prev) => {
      const updatedConfig = { ...prev.configuration };
      const value = updatedConfig[oldKey];
      delete updatedConfig[oldKey];
      updatedConfig[newKey] = value ?? "";
      return { ...prev, configuration: updatedConfig };
    });
  };

  const handleConfigChange = (key: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      configuration: { ...prev.configuration, [key]: value }
    }));
  };

  const handleAddConfig = () => {
    const newKey = `key${Object.keys(form.configuration).length + 1}`;
    setForm((prev) => ({
      ...prev,
      configuration: { ...prev.configuration, [newKey]: "" }
    }));
  };

  const handleRemoveConfig = (keyToRemove: string) => {
    setForm((prev) => {
      const updatedConfig = { ...prev.configuration };
      delete updatedConfig[keyToRemove];
      return { ...prev, configuration: updatedConfig };
    });
  };

  const handleSubmit = async () => {
    const parseResult = productSchema.safeParse(form);
    if (!parseResult.success) {
      const fieldErrors: Partial<Record<keyof ProductForm, string>> = {};
      parseResult.error.errors.forEach((err) => {
        const field = err.path[0] as keyof ProductForm;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error("Có lỗi xảy ra", { description: "Vui lòng kiểm tra các trường." });
      return;
    }
    setErrors({});
    await createMutation.mutateAsync(form);
  };

  if (isCategoryLoading || isBrandLoading) {
    return (
      <div className="max-w-4xl mx-auto py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-6">
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-semibold tracking-tight text-black">Tạo sản phẩm mới</h3>
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/products")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Trở về danh sách
        </Button>
      </div>

      <Card>
        <CardHeader className="text-black">
          <CardTitle>Tạo sản phẩm</CardTitle>
          <CardDescription>Điền thông tin chi tiết và cấu hình sản phẩm.</CardDescription>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Đang lưu..." : "Tạo sản phẩm"}
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="product" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="product">Chi tiết sản phẩm</TabsTrigger>
              <TabsTrigger value="config">Cấu hình</TabsTrigger>
            </TabsList>

            {/* Product Details */}
            <TabsContent value="product" className="space-y-4">
              {(
                [
                  { label: "SKU", field: "sku", type: "text", placeholder: "Nhập SKU..." },
                  {
                    label: "Tên sản phẩm",
                    field: "title",
                    type: "text",
                    placeholder: "Nhập tên sản phẩm..."
                  },
                  {
                    label: "Giá",
                    field: "price",
                    type: "number",
                    placeholder: "Nhập giá sản phẩm..."
                  },
                  {
                    label: "Giảm giá",
                    field: "discount",
                    type: "number",
                    placeholder: "Nhập phần trăm giảm giá..."
                  },
                  {
                    label: "Số lượng tồn kho",
                    field: "stockQuantity",
                    type: "number",
                    placeholder: "Nhập số lượng tồn kho..."
                  }
                ] as const
              ).map(({ label, field, type, placeholder }) => (
                <div key={field} className="space-y-1">
                  <Label className="text-black">{label}</Label>
                  <Input
                    type={type}
                    value={form[field]}
                    placeholder={placeholder}
                    onChange={(e) => handleChange(field, e.target.value)}
                  />
                  {errors[field] && <p className="text-sm text-red-500">{errors[field]}</p>}
                </div>
              ))}

              <div className="space-y-1">
                <Label className="text-black">Mô tả</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Nhập mô tả sản phẩm..."
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
              </div>

              <div className="space-y-1">
                <Label>Danh mục</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(value) => handleChange("categoryId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId}</p>}
              </div>

              <div className="space-y-1">
                <Label>Thương hiệu</Label>
                <Select
                  value={form.brandId}
                  onValueChange={(value) => handleChange("brandId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn thương hiệu..." />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.brandId && <p className="text-sm text-red-500">{errors.brandId}</p>}
              </div>

              <div className="space-y-1">
                <Label>Trạng thái</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) => handleChange("status", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                    <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            {/* Configuration */}
            <TabsContent value="config" className="space-y-4">
              {Object.entries(form.configuration).map(([key, value], index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input
                    value={key ?? ""}
                    placeholder="Tên cấu hình..."
                    onChange={(e) => handleConfigKeyChange(key, e.target.value)}
                    className="w-1/3"
                  />
                  <Input
                    value={value ?? ""}
                    placeholder="Giá trị cấu hình..."
                    onChange={(e) => handleConfigChange(key, e.target.value)}
                    className="w-1/2"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveConfig(key)}
                  >
                    <Trash />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddConfig}>
                Thêm cấu hình
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
