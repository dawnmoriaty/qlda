"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Sidebar() {
  const router = useRouter();
  const trpc = useTRPC();

  const { data, isLoading, error } = useQuery(trpc.product.getFeatured.queryOptions({ limit: 3 }));

  return (
    <div className="lg:col-span-1">
      <div className="space-y-6">
        {/* Categories Menu */}
        <div className="hidden lg:block pl-12">
          <CardContent>
            <img src="/img/banner-doc.png" alt="" />
          </CardContent>
        </div>

        {/* Featured Products */}
        <Card className="w-full">
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Sản phẩm nổi bật</h3>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Lỗi tải sản phẩm nổi bật.</AlertDescription>
              </Alert>
            ) : (
              <ul className="space-y-2">
                {data?.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/product/${product.id}`}
                      className="text-sm text-gray-600 hover:text-blue-600 transition-colors block py-1"
                    >
                      {product.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Advertisement */}
        <Card className="bg-gradient-to-br from-orange-400 to-red-500 text-white">
          <CardContent className="p-4 text-center">
            <h3 className="font-bold mb-2">KHUYẾN MÃI</h3>
            <p className="text-sm mb-3">Giảm giá lên đến 30% cho tất cả camera</p>
            <Button
              size="sm"
              variant="secondary"
              className="cursor-pointer"
              onClick={() => router.push("/?category=camera")}
            >
              Xem ngay
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
