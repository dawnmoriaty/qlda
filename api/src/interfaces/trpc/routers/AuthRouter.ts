import { LoginUseCase } from "@api/application/use-cases/user/auth/LoginUseCase";
import { RegisterUseCase } from "@api/application/use-cases/user/auth/RegisterUseCase";
import { loginSchema, signupSchema } from "@api/infrastructure/validators/user.schemas";
import { authProcedure, publicProcedure, router } from "@api/interfaces/trpc/trpc";

export const authRouter = router({
  login: publicProcedure.input(loginSchema).mutation(async ({ input, ctx }) => {
    const loginUseCase = ctx.container.resolve("loginUseCase") as LoginUseCase;
    const result = await loginUseCase.execute(input);
    return result;
  }),

  signup: publicProcedure.input(signupSchema).mutation(async ({ input, ctx }) => {
    const signupUseCase = ctx.container.resolve("registerUseCase") as RegisterUseCase;
    return await signupUseCase.execute(input);
  }),

  me: authProcedure.query(async ({ ctx }) => {
    return ctx.requester;
  })
});
