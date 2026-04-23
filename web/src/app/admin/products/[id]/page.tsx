"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import { Trash, ArrowLeft, ArrowRight } from "lucide-react";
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

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useQuery(trpc.product.getById.queryOptions({ id }));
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

  const updateMutation = useMutation(
    trpc.product.update.mutationOptions({
      onSuccess: async () => {
        toast.success("Cập nhật thành công");
        await Promise.all([
          queryClient.invalidateQueries(trpc.product.getById.queryFilter({ id: id })),
          queryClient.invalidateQueries(trpc.product.list.queryFilter())
        ]);
      }
    })
  );

  useEffect(() => {
    if (product) {
      setForm({
        sku: product.sku,
        title: product.title,
        price: product.price,
        discount: product.discount,
        stockQuantity: product.stockQuantity,
        status: product.status,
        categoryId: product.categoryId,
        brandId: product.brandId ?? "",
        description: product.description ?? "",
        configuration: product.configuration ?? {}
      });
    }
  }, [product]);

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
      toast.error("Có lỗi xảy ra", {
        description: "Vui lòng kiểm tra các trường."
      });
      return;
    }

    setErrors({});
    await updateMutation.mutateAsync({ id, ...form });
  };

  if (isLoading || !product || isCategoryLoading || isBrandLoading) {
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
        <h3 className="text-2xl font-semibold tracking-tight text-black">Quản lý sản phẩm</h3>
        <div className="space-x-2">
          <Button variant="outline" size="sm" onClick={() => router.push("/admin/products")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Trở về danh sách
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/admin/products/${id}/images`)}
          >
            Quản lý hình ảnh
            <ArrowRight className="w-4 h-4 mr-2" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="text-black">
          <CardTitle>Chỉnh sửa sản phẩm</CardTitle>
          <CardDescription>Cập nhật thông tin chi tiết và cấu hình sản phẩm.</CardDescription>
          <Button onClick={handleSubmit} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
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
                <Label className="text-black">Danh mục</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(value) => handleChange("categoryId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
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
                <Label className="text-black">Thương hiệu</Label>
                <Select
                  value={form.brandId}
                  onValueChange={(value) => handleChange("brandId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn thương hiệu" />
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
                <Label className="text-black">Trạng thái</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) => handleChange("status", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái" />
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
                    onChange={(e) => handleConfigKeyChange(key, e.target.value)}
                    className="w-1/3"
                  />
                  <Input
                    value={value ?? ""}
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
