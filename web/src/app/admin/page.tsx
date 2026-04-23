"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { useTRPC } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, DollarSign, Package } from "lucide-react";
import { toZonedTime as utcToZonedTime, format } from "date-fns-tz";

const COLORS = {
  PENDING: "#f59e0b",
  PAID: "#10b981",
  SHIPPED: "#3b82f6",
  DELIVERED: "#059669",
  CANCELLED: "#ef4444"
};

const STATUS_LABELS = {
  PENDING: "Chờ xử lý",
  PAID: "Đã thanh toán",
  SHIPPED: "Đã gửi",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy"
};

export default function DashboardPage() {
  const trpc = useTRPC();
  const [view, setView] = useState<"7-days" | "month" | "6-months">("7-days");

  const {
    data: ordersData,
    isLoading,
    error
  } = useQuery(
    trpc.order.list.queryOptions({
      paging: { limit: undefined },
      condition: {}
    })
  );

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Có lỗi xảy ra khi tải dữ liệu: {error.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!ordersData?.data) {
    return (
      <div className="p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Không có dữ liệu đơn hàng</AlertDescription>
        </Alert>
      </div>
    );
  }

  const orders = ordersData.data;

  const now = new Date();
  const timeZone = "Asia/Ho_Chi_Minh";

  const filteredOrders = orders.filter((order) => {
    const orderDate = new Date(order.createdAt);
    if (view === "7-days") {
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 6);
      return orderDate >= sevenDaysAgo && orderDate <= now;
    } else if (view === "month") {
      return (
        orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear()
      );
    } else if (view === "6-months") {
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      return orderDate >= sixMonthsAgo && orderDate <= now;
    }
    return true;
  });

  const statusCounts = filteredOrders.reduce<Record<string, number>>((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  const statusChartData = Object.entries(statusCounts).map(([status, count]) => ({
    name: STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status,
    value: count,
    status: status as keyof typeof COLORS
  }));

  const revenueByDate = filteredOrders.reduce<Record<string, number>>((acc, order) => {
    if (order.status === "CANCELLED") return acc;
    const dateKey =
      view === "6-months"
        ? format(new Date(order.createdAt), "yyyy-MM")
        : format(new Date(order.createdAt), "yyyy-MM-dd");
    acc[dateKey] = (acc[dateKey] || 0) + order.total;
    return acc;
  }, {});

  const revenueChartData = Object.entries(revenueByDate)
    .map(([date, total]) => {
      const zonedDate = utcToZonedTime(
        view === "6-months" ? new Date(`${date}-01`) : new Date(date),
        timeZone
      );
      return {
        date:
          view === "6-months"
            ? format(zonedDate, "MM/yyyy", { timeZone })
            : format(zonedDate, "dd/MM", { timeZone }),
        revenue: total,
        fullDate: date
      };
    })
    .sort((a, b) => a.fullDate.localeCompare(b.fullDate));

  const totalRevenue = filteredOrders.reduce((sum, order) => {
    if (order.status === "CANCELLED") return sum;
    return sum + order.total;
  }, 0);

  const chartConfig = {
    revenue: {
      label: "Doanh thu",
      color: "#f3f4f6"
    }
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex gap-2">
        <Button
          variant={view === "7-days" ? "default" : "outline"}
          onClick={() => setView("7-days")}
        >
          7 ngày
        </Button>
        <Button variant={view === "month" ? "default" : "outline"} onClick={() => setView("month")}>
          1 tháng
        </Button>
        <Button
          variant={view === "6-months" ? "default" : "outline"}
          onClick={() => setView("6-months")}
        >
          6 tháng
        </Button>
      </div>

      {/* Existing UI remains unchanged below, using updated data */}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-black">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng đơn hàng</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredOrders.length.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Tổng số đơn hàng trong{" "}
              {view === "7-days"
                ? "7 ngày gần nhất"
                : view === "month"
                  ? "tháng này"
                  : "6 tháng gần đây"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-black">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng doanh thu</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} VND</div>
            <p className="text-xs text-muted-foreground">
              Tổng doanh thu trong{" "}
              {view === "7-days"
                ? "7 ngày gần nhất"
                : view === "month"
                  ? "tháng này"
                  : "6 tháng gần đây"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution Chart */}
        <Card className="bg-black">
          <CardHeader>
            <CardTitle>Phân bổ trạng thái đơn hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="mx-auto aspect-square max-h-[300px]">
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.status]} />
                  ))}
                </Pie>
                <ChartTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col">
                              <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Trạng thái
                              </span>
                              <span className="font-bold">{data.name}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Số lượng
                              </span>
                              <span className="font-bold text-muted-foreground">{data.value}</span>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Revenue Chart */}
        <Card className="bg-black">
          <CardHeader>
            <CardTitle>
              Doanh thu {view === "7-days" ? "7 ngày" : view === "month" ? "1 tháng" : "6 tháng"}{" "}
              gần nhất
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <BarChart data={revenueChartData}>
                <XAxis dataKey="date" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => [`${Number(value).toLocaleString()} VND`, "Doanh thu"]}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Status Legend */}
      <Card className="bg-black">
        <CardHeader>
          <CardTitle>Chú thích trạng thái</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <div key={status} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[status as keyof typeof COLORS] }}
                />
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-black">
          <CardHeader>
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-24" />
          </CardContent>
        </Card>
        <Card className="bg-black">
          <CardHeader>
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-32" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-black">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card className="bg-black">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
