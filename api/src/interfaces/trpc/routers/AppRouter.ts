import { authRouter } from "@api/interfaces/trpc/routers/AuthRouter";
import { brandRouter } from "@api/interfaces/trpc/routers/BrandRouter";
import { categoryRouter } from "@api/interfaces/trpc/routers/CategoryRouter";
import { orderRouter } from "@api/interfaces/trpc/routers/OrderRouter";
import { productImageRouter } from "@api/interfaces/trpc/routers/ProductImageRouter";
import { productRouter } from "@api/interfaces/trpc/routers/ProductRouter";
import { userRouter } from "@api/interfaces/trpc/routers/UserRouter";
import { publicProcedure, router } from "@api/interfaces/trpc/trpc";

export const appRouter = router({
  user: userRouter,
  auth: authRouter,
  category: categoryRouter,
  product: productRouter,
  productImage: productImageRouter,
  order: orderRouter,
  brand: brandRouter
});

export type AppRouter = typeof appRouter;
