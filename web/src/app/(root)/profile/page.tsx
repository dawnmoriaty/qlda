"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Save } from "lucide-react";
import { useTRPC } from "@/utils/trpc";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, getProvinces, getDistricts, getWards } from "@/lib/utils";
import type { Province, District, Ward } from "@/types/types";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function ProfilePage() {
  const trpc = useTRPC();
  const { data: user, refetch } = useQuery(trpc.user.getProfile.queryOptions());
  const updateProfile = useMutation(trpc.user.updateProfile.mutationOptions());
  const updateAddress = useMutation(trpc.user.updateAddress.mutationOptions());

  const [tab, setTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileData, setProfileData] = useState({ firstName: "", lastName: "", email: "" });
  const [passwordData, setPasswordData] = useState({ newPassword: "", confirmPassword: "" });

  const [addressData, setAddressData] = useState({
    phone: "",
    province: "",
    district: "",
    ward: "",
    description: ""
  });

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    newPassword: "",
    confirmPassword: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    description: ""
  });

  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  useEffect(() => {
    if (user) {
      setProfileData({ firstName: user.firstName, lastName: user.lastName, email: user.email });
      if (user.address) {
        setAddressData({
          phone: user.address.phone,
          province: user.address.province,
          district: user.address.district,
          ward: user.address.ward,
          description: user.address.description
        });
      }
    }
  }, [user]);

  useEffect(() => {
    getProvinces().then(setProvinces);
  }, []);

  useEffect(() => {
    if (addressData.province) {
      getDistricts(addressData.province).then(setDistricts);
    } else {
      setDistricts([]);
      setWards([]);
    }
  }, [addressData.province]);

  useEffect(() => {
    if (addressData.district) {
      getWards(addressData.district).then(setWards);
    } else {
      setWards([]);
    }
  }, [addressData.district]);

  const handleProvinceChange = (value: string) => {
    setAddressData((prev) => ({ ...prev, province: value, district: "", ward: "" }));
  };

  const handleDistrictChange = (value: string) => {
    setAddressData((prev) => ({ ...prev, district: value, ward: "" }));
  };

  const handleWardChange = (value: string) => {
    setAddressData((prev) => ({ ...prev, ward: value }));
  };

  const validate = () => {
    const profileErrors = {
      firstName: profileData.firstName ? "" : "Họ là bắt buộc",
      lastName: profileData.lastName ? "" : "Tên là bắt buộc",
      newPassword:
        passwordData.newPassword && passwordData.newPassword.length < 6
          ? "Mật khẩu phải có ít nhất 6 ký tự"
          : "",
      confirmPassword:
        passwordData.newPassword !== passwordData.confirmPassword
          ? "Mật khẩu xác nhận không khớp"
          : ""
    };
    const addressErrors = {
      phone:
        addressData.phone && !/^[0-9]{10,11}$/.test(addressData.phone.replace(/\s/g, ""))
          ? "Số điện thoại không hợp lệ"
          : "",
      province: addressData.province ? "" : "Tỉnh/Thành phố là bắt buộc",
      district: addressData.district ? "" : "Quận/Huyện là bắt buộc",
      ward: addressData.ward ? "" : "Phường/Xã là bắt buộc",
      description: addressData.description ? "" : "Chi tiết địa chỉ là bắt buộc"
    };
    const allErrors = { ...profileErrors, ...addressErrors };
    setErrors(allErrors);
    return !Object.values(allErrors).some(Boolean);
  };

  const isSaving = updateProfile.isPending || updateAddress.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await updateProfile.mutateAsync({
        ...profileData,
        password: passwordData.newPassword || undefined
      });
      await updateAddress.mutateAsync(addressData);
      setPasswordData({ newPassword: "", confirmPassword: "" });
      await refetch();
      toast.success("✅ Cập nhật thành công", { description: "Thông tin đã được lưu" });
    } catch {
      toast.error("❌ Lỗi", { description: "Không thể cập nhật thông tin" });
    }
  };

  if (!user) return null;

  return (
    <main className="bg-gray-100 py-10 px-4 sm:px-6 lg:px-8 flex justify-center">
      <Card className="w-full max-w-3xl shadow-lg rounded-lg overflow-hidden text-black">
        <CardHeader className="bg-gray-50 p-6 border-b border-gray-200">
          <CardTitle className="text-3xl font-extrabold text-gray-900">Hồ sơ của bạn</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit}>
            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid grid-cols-2 h-12 mb-6 bg-gray-100 rounded-md p-1">
                <TabsTrigger value="profile">Thông tin cá nhân</TabsTrigger>
                <TabsTrigger value="address">Địa chỉ mặc định</TabsTrigger>
              </TabsList>

              <TabsContent value="profile">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Họ</Label>
                    <Input
                      placeholder="Nhập họ của bạn"
                      value={profileData.firstName}
                      onChange={(e) =>
                        setProfileData((prev) => ({ ...prev, firstName: e.target.value }))
                      }
                      className={cn(errors.firstName && "border-red-500", "bg-gray-100")}
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <Label>Tên</Label>
                    <Input
                      placeholder="Nhập tên của bạn"
                      value={profileData.lastName}
                      onChange={(e) =>
                        setProfileData((prev) => ({ ...prev, lastName: e.target.value }))
                      }
                      className={cn(errors.lastName && "border-red-500", "bg-gray-100")}
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    placeholder="Email của bạn"
                    value={profileData.email}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                <div>
                  <Label>Mật khẩu mới</Label>
                  <div className="relative">
                    <Input
                      placeholder="Nhập mật khẩu mới (nếu muốn đổi)"
                      type={showPassword ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))
                      }
                      className={cn(errors.newPassword && "border-red-500", "bg-gray-100")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>
                  )}
                </div>
                <div>
                  <Label>Xác nhận mật khẩu</Label>
                  <div className="relative">
                    <Input
                      placeholder="Nhập lại mật khẩu mới"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      className={cn(errors.confirmPassword && "border-red-500", "bg-gray-100")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="address">
                <div className="space-y-4">
                  <div>
                    <Label>Số điện thoại</Label>
                    <Input
                      placeholder="Nhập số điện thoại"
                      value={addressData.phone}
                      onChange={(e) =>
                        setAddressData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className={cn(errors.phone && "border-red-500", "bg-gray-100")}
                    />
                    {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
                  </div>

                  {[
                    { id: "province", label: "Tỉnh/Thành phố", options: provinces },
                    { id: "district", label: "Quận/Huyện", options: districts },
                    { id: "ward", label: "Phường/Xã", options: wards }
                  ].map((field) => (
                    <div key={field.id}>
                      <Label>{field.label}</Label>
                      <Select
                        value={addressData[field.id as keyof typeof addressData]}
                        onValueChange={(value) => {
                          if (field.id === "province") handleProvinceChange(value);
                          else if (field.id === "district") handleDistrictChange(value);
                          else if (field.id === "ward") handleWardChange(value);
                        }}
                      >
                        <SelectTrigger
                          className={cn(
                            errors[field.id as keyof typeof errors] && "border-red-500",
                            "bg-gray-100"
                          )}
                        >
                          <SelectValue placeholder={`Chọn ${field.label.toLowerCase()}`} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {field.options.map((option) => (
                              <SelectItem key={option.code} value={String(option.code)}>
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

                  <div>
                    <Label>Chi tiết địa chỉ</Label>
                    <Textarea
                      placeholder="Nhập chi tiết địa chỉ (số nhà, đường,...)"
                      value={addressData.description}
                      onChange={(e) =>
                        setAddressData((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className={cn(errors.description && "border-red-500", "bg-gray-100")}
                    />
                    {errors.description && (
                      <p className="text-red-500 text-sm">{errors.description}</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              <Button type="submit" className="mt-6 w-full bg-orange-500 hover:bg-orange-600">
                <Save className="mr-2 w-4 h-4" />
                {isSaving ? "Đang lưu..." : "Lưu tất cả thay đổi"}
              </Button>
            </Tabs>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
