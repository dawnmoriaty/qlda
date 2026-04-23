"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { useTRPC } from "@/utils/trpc";
import { useMutation } from "@tanstack/react-query";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false
  });
  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const trpc = useTRPC();

  const signup = useMutation(
    trpc.auth.signup.mutationOptions({
      onSuccess: () => setShowSuccess(true),
      onError: (err) => {
        console.error("Signup error", err);
        setErrors((prev) => ({
          ...prev,
          email: "Email đã tồn tại hoặc không hợp lệ"
        }));
      }
    })
  );

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateForm = () => {
    const newErrors = {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: ""
    };

    if (!formData.firstName) newErrors.firstName = "Họ là bắt buộc";
    if (!formData.lastName) newErrors.lastName = "Tên là bắt buộc";
    if (!formData.email) newErrors.email = "Email là bắt buộc";
    else if (!validateEmail(formData.email)) newErrors.email = "Email không hợp lệ";
    if (!formData.password) newErrors.password = "Mật khẩu là bắt buộc";
    else if (formData.password.length < 6) newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    if (!formData.confirmPassword) newErrors.confirmPassword = "Vui lòng nhập lại mật khẩu";
    else if (formData.confirmPassword !== formData.password)
      newErrors.confirmPassword = "Mật khẩu nhập lại không khớp";
    if (!formData.acceptTerms) newErrors.acceptTerms = "Bạn phải đồng ý với điều khoản sử dụng";

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signup.mutateAsync({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName
      });

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        acceptTerms: false
      });
    } catch (error) {
      console.error("Register error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (!isDirty) setIsDirty(true);
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="w-full flex items-start justify-center pt-4 bg-white">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-400 to-orange-500 items-start justify-center m-4 rounded-xl h-auto">
        <div className="max-w-md text-white my-4">
          <h1 className="text-3xl font-bold mb-4">TechStore</h1>
          <p className="text-base mb-2 opacity-90">
            Chuyên cung cấp camera, máy tính và thiết bị công nghệ chất lượng cao
          </p>
          <Image
            src="/img/bia.png"
            alt="Dashboard illustration"
            width={400}
            height={100}
            className="h-auto"
          />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-start justify-center p-4 bg-gray-50">
        <Card className="w-full max-w-md bg-white shadow-lg">
          <CardContent className="px-6 py-4">
            <div className="text-center mb-3">
              <div className="flex items-center justify-center mb-3">
                <div className="w-10 h-10 flex items-center justify-center">
                  <img src="/img/logo.png" alt="Logo" />
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">TechStore</span>
              </div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Đăng ký tài khoản</h2>
              <p className="text-gray-600 text-sm">Vui lòng điền thông tin đăng ký</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-1">
              {[
                { id: "firstName", label: "Họ", type: "text" },
                { id: "lastName", label: "Tên", type: "text" },
                { id: "email", label: "Email", type: "email" }
              ].map(({ id, label, type }) => (
                <div key={id} className="space-y-1">
                  <Label className="text-black" htmlFor={id}>
                    {label}
                  </Label>
                  <Input
                    id={id}
                    type={type}
                    placeholder={`Nhập ${label.toLowerCase()}`}
                    value={(formData as any)[id]}
                    onChange={(e) => handleInputChange(id, e.target.value)}
                    className={(errors as any)[id] ? "border-red-500" : ""}
                  />
                  {(errors as any)[id] && (
                    <p className="text-red-500 text-sm">{(errors as any)[id]}</p>
                  )}
                </div>
              ))}

              {[
                { id: "password", label: "Mật khẩu", show: showPassword, toggle: setShowPassword },
                {
                  id: "confirmPassword",
                  label: "Nhập lại mật khẩu",
                  show: showConfirmPassword,
                  toggle: setShowConfirmPassword
                }
              ].map(({ id, label, show, toggle }) => (
                <div key={id} className="space-y-1">
                  <Label className="text-black" htmlFor={id}>
                    {label}
                  </Label>
                  <div className="relative">
                    <Input
                      id={id}
                      type={show ? "text" : "password"}
                      placeholder={label}
                      value={(formData as any)[id]}
                      onChange={(e) => handleInputChange(id, e.target.value)}
                      className={(errors as any)[id] ? "border-red-500" : ""}
                    />
                    <button
                      type="button"
                      onClick={() => toggle(!show)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {(errors as any)[id] && (
                    <p className="text-red-500 text-sm">{(errors as any)[id]}</p>
                  )}
                </div>
              ))}

              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="terms"
                    className="w-4 h-4 border-gray-300 rounded text-orange-500 focus:ring-orange-500 cursor-pointer"
                    onChange={(e) => {
                      handleInputChange("acceptTerms", e.target.checked);
                      if (!isDirty) setIsDirty(true);
                      if (e.target.checked && errors.acceptTerms) {
                        setErrors((prev) => ({ ...prev, acceptTerms: "" }));
                      }
                    }}
                    checked={formData.acceptTerms}
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600">
                    Tôi đồng ý với{" "}
                    <Link
                      href="/dieu-khoan"
                      className="text-orange-500 hover:text-orange-600 underline font-medium"
                    >
                      điều khoản sử dụng
                    </Link>
                  </label>
                </div>
                {errors.acceptTerms && <p className="text-red-500 text-sm">{errors.acceptTerms}</p>}
              </div>

              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg font-medium cursor-pointer"
                disabled={isLoading}
              >
                {isLoading ? "Đang đăng ký..." : "Đăng ký"}
              </Button>

              <div className="text-center mt-2">
                <p className="text-gray-600 text-sm">
                  Đã có tài khoản?{" "}
                  <Link
                    href="/auth/login"
                    className="text-orange-500 hover:text-orange-600 font-medium"
                  >
                    Đăng nhập
                  </Link>
                </p>
              </div>
            </form>

            {showSuccess && (
              <div className="fixed inset-0 bg-black/10 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-xl shadow-2xl max-w-md w-full mx-4">
                  <div className="w-20 h-20 rounded-full bg-green-100 mx-auto flex items-center justify-center mb-4">
                    <svg
                      className="w-10 h-10 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Chúc mừng!</h3>
                  <p className="text-gray-600 text-center mb-4">Đăng ký tài khoản thành công</p>
                  <button
                    onClick={() => setShowSuccess(false)}
                    className="w-full py-2.5 bg-orange-500 text-white rounded-lg text-lg font-medium hover:bg-orange-600 transition-colors"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
