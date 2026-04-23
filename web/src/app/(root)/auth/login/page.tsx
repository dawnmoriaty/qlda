"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useTRPC } from "@/utils/trpc";
import { useMutation } from "@tanstack/react-query";

export default function LoginPage() {
  const router = useRouter();
  const trpc = useTRPC();
  const setAuthData = useAuthStore((s) => s.setAuthData);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "", general: "" });
  const [isDirty, setIsDirty] = useState(false);

  const loginMutation = useMutation(
    trpc.auth.login.mutationOptions({
      onSuccess: (data) => {
        setAuthData(data);
        router.push("/");
      },
      onError: () => {
        setErrors((prev) => ({
          ...prev,
          general: "Email hoặc mật khẩu không đúng"
        }));
      }
    })
  );

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateForm = () => {
    const newErrors = { email: "", password: "", general: "" };

    if (!formData.email) newErrors.email = "Email là bắt buộc";
    else if (!validateEmail(formData.email)) newErrors.email = "Email không hợp lệ";

    if (!formData.password) newErrors.password = "Mật khẩu là bắt buộc";
    else if (formData.password.length < 6) newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    loginMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (!isDirty) setIsDirty(true);
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "", general: "" }));
    }
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  return (
    <div className="w-full flex items-start justify-center pt-4 bg-white">
      <div className="flex flex-1 items-start justify-center pt-6 pb-10 px-4">
        {/* Left side */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-400 to-orange-500 items-center justify-center rounded-xl m-4">
          <div className="max-w-md text-white">
            <h1 className="text-4xl font-bold mb-6 leading-tight">TechStore</h1>
            <p className="text-lg mb-4 opacity-90">
              Chuyên cung cấp camera, máy tính và thiết bị công nghệ chất lượng cao
            </p>
            <Image
              src="/img/bia.png"
              alt="Illustration"
              width={350}
              height={100}
              className="h-auto"
            />
          </div>
        </div>

        {/* Right side - Login form */}
        <div className="w-full lg:w-1/2 flex items-start justify-center p-4 bg-gray-50">
          <Card className="w-full max-w-md bg-white shadow-lg">
            <CardContent className="px-8 py-4">
              <div className="text-center mb-3">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-10 h-10 flex items-center justify-center">
                    <img src="/img/logo.png" alt="Logo" />
                  </div>
                  <span className="ml-2 text-xl font-bold text-gray-900">TechStore</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  Chào mừng bạn đến với TechStore
                </h2>
                <p className="text-gray-600">Vui lòng nhập tài khoản của bạn</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {errors.general && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm">{errors.general}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-black">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Nhập email của bạn"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-black">
                    Mật khẩu
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Nhập mật khẩu"
                      value={formData.password}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      className={`pr-10 ${errors.password ? "border-red-500" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                </div>

                <div className="text-right">
                  <Link
                    href="/auth/forgot-password"
                    className="text-sm text-orange-500 hover:text-orange-600"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-medium"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
                </Button>

                <div className="text-center mt-4">
                  <p className="text-gray-600">
                    Bạn chưa có tài khoản?{" "}
                    <Link
                      href="/auth/register"
                      className="text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Đăng ký
                    </Link>
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
