// Updated UserDetailPage.tsx to match your provided UI fully
// - Consistent card, tab, button layout
// - Disabled all fields except role/status for ADMIN
// - Uses zod + sonner + consistent ShadCN UI
// - Displays province/district/ward names resolved from codes

"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
  SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { z } from "zod";
import { toast } from "sonner";
import { getProvinces, getDistricts, getWards } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

const userSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  status: z.enum(["ACTIVE", "INACTIVE", "DELETED"]),
  role: z.enum(["ADMIN", "CUSTOMER"]),
  address: z.object({
    phone: z.string(),
    description: z.string(),
    province: z.string(),
    district: z.string(),
    ward: z.string()
  })
});

type UserForm = z.infer<typeof userSchema>;

export default function UserDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery(trpc.user.getById.queryOptions({ id }));
  const currentUser = useQuery(trpc.auth.me.queryOptions());
  const isAdmin = currentUser.data?.role === "ADMIN";

  const [form, setForm] = useState<UserForm>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    status: "ACTIVE",
    role: "CUSTOMER",
    address: {
      phone: "",
      description: "",
      province: "",
      district: "",
      ward: ""
    }
  });

  const updateMutation = useMutation(
    trpc.user.update.mutationOptions({
      onSuccess: async () => {
        toast.success("Cập nhật người dùng thành công");
        await Promise.all([
          queryClient.invalidateQueries(trpc.user.getById.queryFilter({ id: id })),
          queryClient.invalidateQueries(trpc.user.list.queryFilter())
        ]);
      },
      onError: () => {
        toast.error("Cập nhật thất bại");
      }
    })
  );

  useEffect(() => {
    if (user) {
      setForm({
        email: user.email,
        password: user.password,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        role: user.role,
        address: {
          phone: user.address?.phone || "",
          description: user.address?.description || "",
          province: user.address?.province || "",
          district: user.address?.district || "",
          ward: user.address?.ward || ""
        }
      });
    }
  }, [user]);

  const [provinceName, setProvinceName] = useState("");
  const [districtName, setDistrictName] = useState("");
  const [wardName, setWardName] = useState("");

  useEffect(() => {
    const loadLocationNames = async () => {
      if (!form.address.province || !form.address.district || !form.address.ward) return;

      const [provinces, districts, wards] = await Promise.all([
        getProvinces(),
        getDistricts(form.address.province),
        getWards(form.address.district)
      ]);

      setProvinceName(provinces.find((p) => String(p.code) === form.address.province)?.name ?? "");
      setDistrictName(districts.find((d) => String(d.code) === form.address.district)?.name ?? "");
      setWardName(wards.find((w) => String(w.code) === form.address.ward)?.name ?? "");
    };

    loadLocationNames();
  }, [form.address.province, form.address.district, form.address.ward]);

  const handleSubmit = async () => {
    const result = userSchema.safeParse(form);

    if (!result.success) {
      toast.error("Dữ liệu không hợp lệ", {
        description: result.error.errors.map((e) => e.message).join(", ")
      });
      return;
    }

    let payload = { id, ...form } as any;

    if (!user?.address) {
      delete payload.address;
    }
    delete payload.password;

    await updateMutation.mutateAsync(payload);
  };

  if (isLoading || !user) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-6">
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-semibold tracking-tight text-black">Quản lý người dùng</h3>
        <Button
          variant="outline"
          onClick={() => {
            router.push("/admin/users");
          }}
          className="text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Trở về danh sách
        </Button>
      </div>

      <Card>
        <CardHeader className="text-black">
          <CardTitle>Chỉnh sửa người dùng</CardTitle>
          <CardDescription>Cập nhật thông tin chi tiết người dùng</CardDescription>
          <Button onClick={handleSubmit} disabled={!isAdmin || updateMutation.isPending}>
            {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="user">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="user">Thông tin</TabsTrigger>
              <TabsTrigger value="address">Địa chỉ</TabsTrigger>
            </TabsList>

            <TabsContent value="user" className="space-y-4">
              <Input disabled placeholder="Email" value={form.email} />
              <Input disabled type="password" placeholder="Password" value={form.password} />
              <Input disabled placeholder="First Name" value={form.firstName} />
              <Input disabled placeholder="Last Name" value={form.lastName} />
              <Select
                disabled={!isAdmin}
                value={form.status}
                onValueChange={(v) => setForm((p) => ({ ...p, status: v as UserForm["status"] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                </SelectContent>
              </Select>
              <Select
                disabled={!isAdmin}
                value={form.role}
                onValueChange={(v) => setForm((p) => ({ ...p, role: v as UserForm["role"] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUSTOMER">CUSTOMER</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </TabsContent>

            <TabsContent value="address" className="space-y-4">
              <Input disabled placeholder="Số điện thoại" value={form.address.phone} />
              <Input disabled placeholder="Mô tả" value={form.address.description} />
              <Input disabled placeholder="Tỉnh / Thành phố" value={provinceName} />
              <Input disabled placeholder="Quận / Huyện" value={districtName} />
              <Input disabled placeholder="Phường / Xã" value={wardName} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
