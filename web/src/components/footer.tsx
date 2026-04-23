"use client";

import { Button } from "@/components/ui/button";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa";
import { MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-12">
      <div className="container mx-auto px-4 py-6 sm:py-8 lg:py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-12">
          {/* Company Info */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="font-bold text-lg sm:text-xl mb-3">TechStore</h3>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              Chuyên cung cấp camera, máy tính và thiết bị công nghệ chất lượng cao
            </p>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-gray-500" />
                <p>141 Đường Chiến Thắng - Tân Triều - Thanh Trì - Hà Nội</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-500" />
                <a href="tel:0123456789" className="hover:text-white transition">
                  0123 456 789
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500" />
                <a href="mailto:techstore@gmail.com" className="hover:text-white transition">
                  techstore@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-semibold text-base sm:text-lg mb-3">Sản phẩm</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="/?category=camera" className="hover:text-white transition">
                  Camera
                </a>
              </li>
              <li>
                <a href="/?category=laptop" className="hover:text-white transition">
                  Laptop
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-base sm:text-lg mb-3">Hỗ trợ</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition">
                  Chính sách bảo hành
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Hướng dẫn mua hàng
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Chính sách đổi trả
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Liên hệ
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Map */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="font-semibold text-base sm:text-lg mb-3">Theo dõi chúng tôi</h4>
            <div className="flex space-x-3 mb-4">
              {[
                {
                  href: "https://facebook.com/yourpage",
                  icon: <FaFacebookF className="w-4 h-4 text-blue-500 group-hover:text-blue-400" />,
                  hover: "hover:border-blue-500 hover:bg-blue-500/10"
                },
                {
                  href: "https://instagram.com/yourpage",
                  icon: <FaInstagram className="w-4 h-4 text-pink-500 group-hover:text-pink-400" />,
                  hover: "hover:border-pink-500 hover:bg-pink-500/10"
                },
                {
                  href: "https://tiktok.com/@yourpage",
                  icon: <FaTiktok className="w-4 h-4 text-gray-400 group-hover:text-white" />,
                  hover: "hover:border-gray-400 hover:bg-gray-400/10"
                }
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Button
                    size="sm"
                    variant="outline"
                    className={`w-9 h-9 p-0 rounded-full border-gray-600 ${social.hover} transition`}
                  >
                    {social.icon}
                  </Button>
                </a>
              ))}
            </div>
            <div className="w-full h-28 sm:h-32 rounded-md overflow-hidden border border-gray-700">
              <iframe
                title="TechStore Location"
                src="https://www.google.com/maps?q=141+Đường+Chiến+Thắng,+Tân+Triều,+Thanh+Trì,+Hà+Nội&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="grayscale hover:grayscale-0 transition duration-300"
              />
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-6 sm:mt-8 pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs sm:text-sm text-gray-400">
            <p>&copy; 2025 TechStore. Bản quyền thuộc về TechStore.</p>
            <div className="flex space-x-4 sm:space-x-6">
              <a href="#" className="hover:text-white transition">
                Điều khoản sử dụng
              </a>
              <a href="#" className="hover:text-white transition">
                Chính sách bảo mật
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
