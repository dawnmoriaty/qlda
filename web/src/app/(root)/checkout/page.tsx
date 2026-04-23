"use client";

import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, CheckCircle, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCartStore } from "@/stores/cartStore";
import Link from "next/link";
import { getProvinces, getDistricts, getWards, getOrderCodeFromId, cn } from "@/lib/utils";
import { Province, District, Ward } from "@/types/types";
import ImageFallback from "@/components/ImageFallBack";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { getSelectedItems, clearSelectedItems } = useCartStore();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [finalOrderTotal, setFinalOrderTotal] = useState(0);

  const [formData, setFormData] = useState({
    phone: "",
    description: "",
    province: "",
    district: "",
    ward: ""
  });

  const [errors, setErrors] = useState({
    phone: "",
    description: "",
    province: "",
    district: "",
    ward: ""
  });

  const { data: profile } = useQuery(trpc.user.getProfile.queryOptions());

  useEffect(() => {
    if (profile?.address) {
      setFormData({
        phone: profile.address.phone ?? "",
        description: profile.address.description ?? "",
        province: profile.address.province ?? "",
        district: profile.address.district ?? "",
        ward: profile.address.ward ?? ""
      });
    }
  }, [profile]);

  const { data: productsData, isLoading: isProductsLoading } = useQuery(
    trpc.product.list.queryOptions({
      paging: { limit: 100 },
      condition: {}
    })
  );

  const products = productsData?.data ?? [];
  const productMap = useMemo(() => {
    const map = new Map<string, (typeof products)[number]>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const selectedCartItems = getSelectedItems()
    .map((item) => {
      const product = productMap.get(item.productId);
      return product
        ? {
            product,
            quantity: item.quantity
          }
        : null;
    })
    .filter(Boolean) as { product: (typeof products)[number]; quantity: number }[];

  const selectedTotalPrice = selectedCartItems.reduce(
    (total, item) => total + item.quantity * item.product.price * (1 - item.product.discount / 100),
    0
  );

  const hasInactiveProducts = selectedCartItems.some((item) => item.product.status !== "ACTIVE");

  useEffect(() => {
    if (profile) {
      setFormData({
        phone: profile.address?.phone ?? "",
        description: profile.address?.description ?? "",
        province: profile.address?.province ?? "",
        district: profile.address?.district ?? "",
        ward: profile.address?.ward ?? ""
      });
    }
  }, [profile]);

  useEffect(() => {
    if (selectedCartItems.length === 0 && !orderSuccess) {
      router.replace("/cart");
    }
  }, [selectedCartItems, orderSuccess, router]);

  useEffect(() => {
    getProvinces().then(setProvinces);
  }, []);

  useEffect(() => {
    if (formData.province) {
      getDistricts(formData.province).then(setDistricts);
    } else {
      setDistricts([]);
      setWards([]);
    }
  }, [formData.province]);

  useEffect(() => {
    if (formData.district) {
      getWards(formData.district).then(setWards);
    } else {
      setWards([]);
    }
  }, [formData.district]);

  const handleProvinceChange = (value: string) => {
    if (value === "") return;
    setFormData((prev) => {
      if (prev.province === value) return prev;
      return { ...prev, province: value, district: "", ward: "" };
    });
  };

  const handleDistrictChange = (value: string) => {
    if (value === "") return;
    setFormData((prev) => {
      if (prev.district === value) return prev;
      return { ...prev, district: value, ward: "" };
    });
  };

  const handleWardChange = (value: string) => {
    if (value === "") return;
    setFormData((prev) => {
      if (prev.ward === value) return prev;
      return { ...prev, ward: value };
    });
  };

  const { mutate: createOrder, isPending } = useMutation(
    trpc.order.create.mutationOptions({
      onSuccess: (data) => {
        setOrderNumber(getOrderCodeFromId(data.id));
        setFinalOrderTotal(selectedTotalPrice);
        clearSelectedItems();
        setOrderSuccess(true);
        queryClient.invalidateQueries(trpc.order.getMyOrders.queryFilter());
      },
      onError: (error) => {
        toast.error("Đặt hàng thất bại", { description: error.message });
      }
    })
  );

  const validateForm = () => {
    const newErrors = { phone: "", description: "", province: "", district: "", ward: "" };
    if (!formData.phone.trim()) {
      newErrors.phone = "Số điện thoại là bắt buộc";
    } else if (!/^[0-9]{10,11}$/.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }
    if (!formData.description.trim()) newErrors.description = "Địa chỉ chi tiết là bắt buộc";
    if (!formData.province) newErrors.province = "Tỉnh/Thành phố là bắt buộc";
    if (!formData.district) newErrors.district = "Quận/Huyện là bắt buộc";
    if (!formData.ward) newErrors.ward = "Phường/Xã là bắt buộc";
    setErrors(newErrors);
    return Object.values(newErrors).every((e) => e === "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !user) return;

    if (hasInactiveProducts) {
      toast.warning(
        "Có sản phẩm đã ngừng bán trong giỏ hàng. Vui lòng loại bỏ trước khi thanh toán."
      );
      return;
    }

    const provinceName = provinces.find((p) => String(p.code) === formData.province)?.name ?? "";
    const districtName = districts.find((d) => String(d.code) === formData.district)?.name ?? "";
    const wardName = wards.find((w) => String(w.code) === formData.ward)?.name ?? "";
    const shippingAddress = `${profile?.firstName ?? ""} ${profile?.lastName ?? ""} - ${formData.phone} - ${formData.description}, ${wardName}, ${districtName}, ${provinceName}`;

    const items = selectedCartItems.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      price: item.product.price * (1 - item.product.discount / 100)
    }));

    createOrder({ userId: user.id, shippingAddress, items });
  };

  const formatPrice = (price: number) => new Intl.NumberFormat("vi-VN").format(price);

  if (isProductsLoading) {
    return <div className="p-8 text-center text-black">Đang tải sản phẩm...</div>;
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-black">
        <div className="max-w-md p-6 bg-white rounded-lg shadow-lg text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Đặt hàng thành công!</h1>
          <p className="mb-2">
            Mã đơn hàng: <strong>{orderNumber}</strong>
          </p>
          <p className="mb-6">
            Tổng tiền: <strong>₫{formatPrice(finalOrderTotal)}</strong>
          </p>
          <Button asChild className="w-full mb-2">
            <Link href="/">Tiếp tục mua sắm</Link>
          </Button>
          <Button asChild variant="secondary" className="w-full">
            <Link href="/profile/orders">Xem đơn hàng</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-black">
      <div className="container mx-auto px-4 py-8">
        <Link href="/cart">
          <Button variant="outline" className="mb-4 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại giỏ hàng
          </Button>
        </Link>
        <h1 className="text-2xl font-bold mb-6">Xác nhận đơn hàng</h1>
        {hasInactiveProducts && (
          <div className="mb-4 p-4 bg-yellow-100 text-yellow-800 rounded">
            <Ban className="inline w-4 h-4 mr-1" /> Có sản phẩm đã ngừng bán trong giỏ hàng. Vui
            lòng loại bỏ trước khi thanh toán.
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Information */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-6 space-y-4 text-black">
                <h2 className="text-lg font-semibold text-black">Thông tin giao hàng</h2>
                {/* Phone */}
                <div>
                  <Label className="text-black">Số điện thoại *</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Nhập số điện thoại"
                    className={cn(errors.phone && "border-red-500", "bg-gray-100")}
                  />
                  {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
                </div>

                {/* Detailed Address */}
                <div>
                  <Label className="text-black">Địa chỉ chi tiết *</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Số nhà, tên đường..."
                    className={cn(errors.description && "border-red-500", "bg-gray-100")}
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm">{errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: "province", label: "Tỉnh/Thành phố", options: provinces },
                    { id: "district", label: "Quận/Huyện", options: districts },
                    { id: "ward", label: "Phường/Xã", options: wards }
                  ].map((field) => (
                    <div key={field.id}>
                      <Label className="text-black">{field.label} *</Label>
                      <Select
                        defaultValue={formData[field.id as keyof typeof formData]}
                        value={formData[field.id as keyof typeof formData]}
                        onValueChange={(value) => {
                          if (field.id === "province") handleProvinceChange(value);
                          else if (field.id === "district") handleDistrictChange(value);
                          else if (field.id === "ward") handleWardChange(value);
                        }}
                        disabled={field.id !== "province" && field.options.length === 0}
                      >
                        <SelectTrigger
                          className={`${
                            errors[field.id as keyof typeof errors]
                              ? "border-red-500"
                              : "bg-gray-100"
                          }`}
                        >
                          <SelectValue placeholder={`Chọn ${field.label.toLowerCase()}`} />
                        </SelectTrigger>
                        <SelectContent className="bg-black text-white">
                          <SelectGroup>
                            {field.options.map((option) => (
                              <SelectItem
                                key={String(option.code)}
                                value={String(option.code)}
                                className="text-white hover:bg-gray-800 focus:bg-gray-800"
                              >
                                {option.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {errors[field.id as keyof typeof errors] && (
                        <p className="text-red-500 text-sm">
                          {errors[field.id as keyof typeof errors]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isPending || hasInactiveProducts}
              className="w-full bg-orange-500 hover:bg-orange-600"
            >
              {isPending ? "Đang xử lý..." : "Xác nhận đặt hàng"}
            </Button>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 space-y-4 text-black">
                <h2 className="text-lg font-semibold">Đơn hàng của bạn</h2>
                {selectedCartItems.map((item) => (
                  <div key={item.product.id} className="flex items-center space-x-3">
                    <ImageFallback
                      src={item.product.thumbnail ?? ""}
                      alt={item.product.title}
                      width={50}
                      height={50}
                      className="rounded"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {item.product.title}
                        {item.product.status !== "ACTIVE" && (
                          <span className="ml-2 text-xs text-red-500">(Ngừng bán)</span>
                        )}
                      </p>
                      <p className="text-sm text-gray-500">Số lượng: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-semibold">
                      ₫
                      {formatPrice(
                        item.product.price * (1 - item.product.discount / 100) * item.quantity
                      )}
                    </div>
                  </div>
                ))}
                <div className="border-t pt-4 flex justify-between font-semibold text-red-600">
                  <span>Tổng cộng:</span>
                  <span>₫{formatPrice(selectedTotalPrice)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      </div>
    </div>
  );
}
