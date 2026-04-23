import { CreateOrderUseCase } from "@api/application/use-cases/order/CreateOrderUseCase";
import { DeleteOrderUseCase } from "@api/application/use-cases/order/DeleteOrderUseCase";
import { GetOrderByIdUseCase } from "@api/application/use-cases/order/GetOrderByIdUseCase";
import { ListOrdersUseCase } from "@api/application/use-cases/order/ListOrdersUseCase";
import { UpdateOrderUseCase } from "@api/application/use-cases/order/UpdateOrderUseCase";

import {
  orderConditionSchema,
  orderCreateSchema,
  orderUpdateSchema
} from "@api/infrastructure/validators/order.schemas";
import { adminProcedure, authProcedure, router } from "@api/interfaces/trpc/trpc";
import { pagingDTOSchema } from "@api/utils/types";
import { PrismaClient } from "@prisma/client";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

export const orderRouter = router({
  getById: adminProcedure.input(z.object({ id: z.string().uuid() })).query(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("getOrderByIdUseCase") as GetOrderByIdUseCase;
    return await useCase.execute(input.id);
  }),

  create: authProcedure.input(orderCreateSchema).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("createOrderUseCase") as CreateOrderUseCase;
    return await useCase.execute(input);
  }),

  update: adminProcedure
    .input(
      orderUpdateSchema.extend({
        id: z.string().uuid()
      })
    )
    .mutation(async (opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("updateOrderUseCase") as UpdateOrderUseCase;
      if (!input.status) {
        throw new Error("Status is required to update order status.");
      }
      await useCase.execute(input.id, input.status);
      return { success: true };
    }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async (opts) => {
    const { ctx, input } = opts;
    const useCase = ctx.container.resolve("deleteOrderUseCase") as DeleteOrderUseCase;
    return await useCase.execute(input.id);
  }),

  list: adminProcedure
    .input(
      z.object({
        condition: orderConditionSchema,
        paging: pagingDTOSchema
      })
    )
    .query(async (opts) => {
      const { ctx, input } = opts;
      const useCase = ctx.container.resolve("listOrdersUseCase") as ListOrdersUseCase;
      return await useCase.execute(input.condition, input.paging);
    }),

  getMyOrders: authProcedure.query(async ({ ctx }) => {
    const prisma = ctx.container.resolve("prisma") as PrismaClient;
    const userId = ctx.requester.id;
    const orders = await prisma.order.findMany({
      where: { userId: userId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    return orders;
  }),

  cancel: authProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const prisma = ctx.container.resolve("prisma");
      const { orderId } = input;

      const order = await prisma.order.findUnique({
        where: { id: orderId }
      });

      if (!order) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Không tìm thấy đơn hàng."
        });
      }

      // 2. Check if user owns the order
      if (order.userId !== ctx.requester.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Bạn không có quyền hủy đơn hàng này."
        });
      }

      // 3. Only allow cancel if order is still PENDING
      if (order.status !== "PENDING") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Chỉ có thể hủy đơn hàng đang chờ xử lý."
        });
      }

      // 4. Update status to CANCELLED
      const cancelledOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: "CANCELLED",
          updatedAt: new Date()
        }
      });

      return cancelledOrder;
    })
});
