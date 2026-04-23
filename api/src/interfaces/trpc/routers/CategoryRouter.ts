import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "@api/interfaces/trpc/trpc";
import { GetCategoryByIdUseCase } from "@api/application/use-cases/category/GetCategoryByIdUseCase";
import { CreateCategoryUseCase } from "@api/application/use-cases/category/CreateCategoryUseCase";
import { UpdateCategoryUseCase } from "@api/application/use-cases/category/UpdateCategoryUseCase";
import { DeleteCategoryUseCase } from "@api/application/use-cases/category/DeleteCategoryUseCase";
import { ListCategoriesUseCase } from "@api/application/use-cases/category/ListCategoriesUseCase";
import {
  categoryConditionSchema,
  categoryCreateSchema,
  categoryUpdateSchema
} from "@api/infrastructure/validators/category.schemas";
import { pagingDTOSchema } from "@api/utils/types";

export const categoryRouter = router({
  getById: publicProcedure.input(z.object({ id: z.string().uuid() })).query((opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("getCategoryByIdUseCase") as GetCategoryByIdUseCase;
    return useCase.execute(input.id);
  }),

  create: adminProcedure.input(categoryCreateSchema).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("createCategoryUseCase") as CreateCategoryUseCase;
    return await useCase.execute(input);
  }),

  update: adminProcedure
    .input(
      categoryUpdateSchema.extend({
        id: z.string().uuid()
      })
    )
    .mutation((opts) => {
      const { ctx, input } = opts;
      const { id, ...data } = input;
      const useCase = ctx.container.resolve("updateCategoryUseCase") as UpdateCategoryUseCase;
      return useCase.execute(id, data);
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation((opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("deleteCategoryUseCase") as DeleteCategoryUseCase;
    return useCase.execute(input.id);
  }),

  list: publicProcedure
    .input(
      z.object({
        condition: categoryConditionSchema,
        paging: pagingDTOSchema
      })
    )
    .query((opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("listCategoriesUseCase") as ListCategoriesUseCase;
      return useCase.execute(input.condition, input.paging);
    })
});
