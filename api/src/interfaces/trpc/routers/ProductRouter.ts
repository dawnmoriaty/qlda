import { CreateProductUseCase } from "@api/application/use-cases/product/CreateProductUseCase";
import { DeleteProductUseCase } from "@api/application/use-cases/product/DeleteProductUseCase";
import { GetProductByIdUseCase } from "@api/application/use-cases/product/GetProductByIdUseCase";
import { ListProductsUseCase } from "@api/application/use-cases/product/ListProductsUseCase";
import { UpdateProductUseCase } from "@api/application/use-cases/product/UpdateProductUseCase";
import {
  productConditionSchema,
  productCreateSchema,
  ProductUpdateSchema
} from "@api/infrastructure/validators/product.schemas";
import { adminProcedure, publicProcedure, router } from "@api/interfaces/trpc/trpc";
import { pagingDTOSchema } from "@api/utils/types";
import { Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";

export const productRouter = router({
  getById: publicProcedure.input(z.object({ id: z.string().uuid() })).query(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("getProductByIdUseCase") as GetProductByIdUseCase;
    return await useCase.execute(input.id);
  }),

  create: adminProcedure.input(productCreateSchema).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("createProductUseCase") as CreateProductUseCase;
    return await useCase.execute(input);
  }),

  update: adminProcedure
    .input(
      ProductUpdateSchema.extend({
        id: z.string().uuid()
      })
    )
    .mutation(async (opts) => {
      const { ctx, input } = opts;
      const { id, ...data } = input;
      const useCase = ctx.container.resolve("updateProductUseCase") as UpdateProductUseCase;
      return await useCase.execute(id, data);
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("deleteProductUseCase") as DeleteProductUseCase;
    return await useCase.execute(input.id);
  }),

  list: publicProcedure
    .input(
      z.object({
        condition: productConditionSchema,
        paging: pagingDTOSchema
      })
    )
    .query(async (opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("listProductsUseCase") as ListProductsUseCase;
      return await useCase.execute(input.condition, input.paging);
    }),

  getFeatured: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(10).default(2) }))
    .query(async ({ ctx, input }) => {
      const prisma: PrismaClient = ctx.container.resolve("prisma");
      const products = await prisma.product.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          title: true,
          orderItems: {
            select: { quantity: true }
          }
        }
      });

      const productQuantities = products.map((product) => ({
        id: product.id,
        title: product.title,
        totalQuantity: product.orderItems.reduce((sum, item) => sum + item.quantity, 0)
      }));

      const topProducts = productQuantities
        .sort((a, b) => b.totalQuantity - a.totalQuantity)
        .slice(0, input.limit);

      return topProducts.map(({ id, title }) => ({ id, title }));
    })
});
