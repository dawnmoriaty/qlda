import { z } from "zod";
import { adminProcedure, authProcedure, publicProcedure, router } from "@api/interfaces/trpc/trpc";
import { GetUserByIdUseCase } from "@api/application/use-cases/user/GetUserByIdUseCase";
import { CreateUserUseCase } from "@api/application/use-cases/user/CreateUserUseCase";
import { UpdateUserUseCase } from "@api/application/use-cases/user/UpdateUserUseCase";
import { DeleteUserUseCase } from "@api/application/use-cases/user/DeleteUserUseCase";
import { ListUsersUseCase } from "@api/application/use-cases/user/ListUsersUseCase";
import {
  updateAddressSchema,
  updateProfileSchema,
  userConditionSchema,
  userCreateSchema,
  userUpdateSchema
} from "@api/infrastructure/validators/user.schemas";
import { pagingDTOSchema } from "@api/utils/types";

export const userRouter = router({
  getById: adminProcedure.input(z.object({ id: z.string().uuid() })).query(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("getUserByIdUseCase") as GetUserByIdUseCase;
    return await useCase.execute(input.id);
  }),

  create: adminProcedure.input(userCreateSchema).mutation(async (opts) => {
    const { ctx, input } = opts;
    console.log(input);
    const useCase = ctx.container.resolve("createUserUseCase") as CreateUserUseCase;
    return await useCase.execute(input);
  }),

  update: adminProcedure
    .input(
      userUpdateSchema.extend({
        id: z.string().uuid()
      })
    )
    .mutation(async (opts) => {
      const { ctx, input } = opts;
      const { id, ...data } = input;
      const useCase = ctx.container.resolve("updateUserUseCase") as UpdateUserUseCase;
      return await useCase.execute(id, data);
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("deleteUserUseCase") as DeleteUserUseCase;
    return await useCase.execute(input.id);
  }),

  list: adminProcedure
    .input(
      z.object({
        condition: userConditionSchema,
        paging: pagingDTOSchema
      })
    )
    .query(async (opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("listUsersUseCase") as ListUsersUseCase;
      return await useCase.execute(input.condition, input.paging);
    }),

  getProfile: authProcedure.query(async ({ ctx, input }) => {
    const userId = ctx.requester.id;
    const useCase = ctx.container.resolve("getUserByIdUseCase") as GetUserByIdUseCase;

    return await useCase.execute(userId);
  }),

  updateProfile: authProcedure.input(updateProfileSchema).mutation(async ({ ctx, input }) => {
    const userId = ctx.requester.id;
    const useCase = ctx.container.resolve("updateUserUseCase") as UpdateUserUseCase;

    return await useCase.execute(userId, input);
  }),

  updateAddress: authProcedure.input(updateAddressSchema).mutation(async ({ ctx, input }) => {
    const userId = ctx.requester.id;
    const useCase = ctx.container.resolve("updateUserUseCase") as UpdateUserUseCase;

    return await useCase.execute(userId, { address: input });
  })
});
