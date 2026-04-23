import { container } from "@api/configs/container";
import { initTRPC, TRPCError } from "@trpc/server";
import { CreateFastifyContextOptions } from "@trpc/server/adapters/fastify";
import { ZodError } from "zod";
import { verifyToken } from "@api/utils/jwt";
import { User } from "@api/domain/entities/User";

export type Requester = Pick<ReturnType<User["toPrimitives"]>, "id" | "email" | "role">;

export const createContext = ({ req, res }: CreateFastifyContextOptions) => {
  const scopedContainer = container.createScope();

  let requester: Requester | null = null;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1] ?? "";

    try {
      requester = verifyToken(token) as Requester;
    } catch (err) {
      requester = null;
    }
  }

  return {
    container: scopedContainer,
    req,
    res,
    requester: requester
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

export interface Meta {
  authRequired?: boolean;
  role?: Array<"CUSTOMER" | "ADMIN">;
}

const t = initTRPC
  .context<Context>()
  .meta<Meta>()
  .create({
    defaultMeta: { authRequired: false },
    errorFormatter(opts) {
      const { shape, error } = opts;
      return {
        ...shape,
        data: {
          ...shape.data,
          zodError:
            error.code === "BAD_REQUEST" && error.cause instanceof ZodError
              ? error.cause.flatten()
              : null
        }
      };
    }
  });

export const router = t.router;

export const publicProcedure = t.procedure;

export const authProcedure = publicProcedure
  .use(async function isAuthed(opts) {
    const { ctx, meta } = opts;

    if (!ctx.requester) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "User not authenticated" });
    }

    if (meta?.role && !meta.role.includes(ctx.requester.role)) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient role" });
    }

    return opts.next({
      ctx: {
        requester: ctx.requester
      }
    });
  })
  .meta({
    authRequired: true,
    role: ["CUSTOMER", "ADMIN"]
  });

export const adminProcedure = authProcedure.meta({ role: ["ADMIN"] });
