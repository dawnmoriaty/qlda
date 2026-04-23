"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { toast } from "sonner";
import { ArrowLeft, Upload, Trash, Image as ImageIcon, ArrowRight } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import ImageFallback from "@/components/ImageFallBack";

export default function ProductImagesPage() {
  const { id: productId } = useParams<{ id: string }>();
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  const { data: product, isLoading } = useQuery(
    trpc.product.getById.queryOptions({ id: productId })
  );

  const presignMutation = useMutation(trpc.productImage.getPresignedUploadUrl.mutationOptions());
  const addImageMutation = useMutation(trpc.productImage.addImage.mutationOptions());
  const deleteImageMutation = useMutation(trpc.productImage.deleteImage.mutationOptions());
  const setThumbnailMutation = useMutation(trpc.productImage.setThumbnail.mutationOptions());

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: trpc.product.getById.queryKey({ id: productId }) });

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFile(file);
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      const { uploadUrl, imageUrl } = await presignMutation.mutateAsync({
        productId,
        filename: file.name,
        contentType: file.type
      });

      await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type
        },
        body: file
      });

      await addImageMutation.mutateAsync({ productId, imageUrl });
      toast.success("Tải ảnh lên thành công!");
      await invalidate();

      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      toast.error("Có lỗi xảy ra khi tải ảnh lên.");
    }
  };

  const handleDelete = async (imageUrl: string) => {
    await deleteImageMutation.mutateAsync({ productId, imageUrl });
    toast.success("Đã xóa ảnh.");
    await invalidate();
  };

  const handleSetThumbnail = async (imageUrl: string) => {
    await setThumbnailMutation.mutateAsync({ productId, imageUrl });
    toast.success("Đã đặt ảnh làm ảnh đại diện.");
    await invalidate();
  };

  if (isLoading || !product) {
    return (
      <div className="max-w-3xl mx-auto py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 space-y-6">
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={() => router.push(`/admin/products/`)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Trở về danh sách
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/admin/products/${productId}`)}
        >
          Quản lý thông tin sản phẩm
          <ArrowRight className="w-4 h-4 mr-2" />
        </Button>
      </div>

      <Card>
        <CardHeader className="text-black">
          <CardTitle>Quản lý ảnh sản phẩm</CardTitle>
          <CardDescription>Thêm, xóa hoặc đặt ảnh đại diện cho sản phẩm của bạn.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-black">Chọn ảnh để tải lên</Label>
            <Input ref={fileRef} type="file" accept="image/*" onChange={handleSelectFile} />
            <Button
              onClick={handleUpload}
              disabled={!file || presignMutation.isPending || addImageMutation.isPending}
            >
              {addImageMutation.isPending ? (
                "Đang tải lên..."
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" /> Tải ảnh lên
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {product.productImages?.map((img) => (
              <Card key={img.id} className="overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <ImageFallback
                    src={img.url}
                    alt="Product"
                    fill
                    className="object-cover rounded-t-md"
                  />
                </div>
                <CardFooter className="flex flex-col space-y-2 p-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(img.url)}
                    disabled={deleteImageMutation.isPending}
                  >
                    <Trash className="w-4 h-4 mr-1" /> Xóa
                  </Button>
                  <Button
                    onClick={() => handleSetThumbnail(img.url)}
                    size="sm"
                    variant={product.thumbnail === img.url ? "default" : "outline"}
                    disabled={setThumbnailMutation.isPending}
                  >
                    <ImageIcon className="w-4 h-4 mr-1" />
                    {product.thumbnail === img.url ? "Ảnh đại diện" : "Đặt làm ảnh đại diện"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
