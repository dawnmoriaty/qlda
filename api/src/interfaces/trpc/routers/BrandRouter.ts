import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "@api/interfaces/trpc/trpc";
import { GetBrandByIdUseCase } from "@api/application/use-cases/brand/GetBrandByIdUseCase";
import { CreateBrandUseCase } from "@api/application/use-cases/brand/CreateBrandUseCase";
import { UpdateBrandUseCase } from "@api/application/use-cases/brand/UpdateBrandUseCase";
import { DeleteBrandUseCase } from "@api/application/use-cases/brand/DeleteBrandUseCase";
import { ListBrandsUseCase } from "@api/application/use-cases/brand/ListBrandsUseCase";
import {
  brandConditionSchema,
  brandCreateSchema,
  brandUpdateSchema
} from "@api/infrastructure/validators/brand.schemas";
import { pagingDTOSchema } from "@api/utils/types";

export const brandRouter = router({
  getById: publicProcedure.input(z.object({ id: z.string().uuid() })).query((opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("getBrandByIdUseCase") as GetBrandByIdUseCase;
    return useCase.execute(input.id);
  }),

  create: adminProcedure.input(brandCreateSchema).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("createBrandUseCase") as CreateBrandUseCase;
    return await useCase.execute(input);
  }),

  update: adminProcedure
    .input(
      brandUpdateSchema.extend({
        id: z.string().uuid()
      })
    )
    .mutation((opts) => {
      const { ctx, input } = opts;
      const { id, ...data } = input;
      const useCase = ctx.container.resolve("updateBrandUseCase") as UpdateBrandUseCase;
      return useCase.execute(id, data);
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation((opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("deleteBrandUseCase") as DeleteBrandUseCase;
    return useCase.execute(input.id);
  }),

  list: publicProcedure
    .input(
      z.object({
        condition: brandConditionSchema,
        paging: pagingDTOSchema
      })
    )
    .query((opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("listBrandsUseCase") as ListBrandsUseCase;
      return useCase.execute(input.condition, input.paging);
    })
});
