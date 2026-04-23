import z from "zod";
import { orderPropsSchema, orderSchema, ORDER_STATUSES } from "@api/domain/entities/Order";

export const orderConditionSchema = orderSchema
  .pick({
    userId: true,
    status: true
  })
  .partial();

export type OrderConditionDTO = z.infer<typeof orderConditionSchema>;

export const orderCreateSchema = orderPropsSchema
  .omit({
    status: true,
    items: true,
    total: true
  })
  .extend({
    items: z.array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive()
      })
    )
  });

export type CreateOrderDTO = z.infer<typeof orderCreateSchema>;

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  shippingAddress: z.string().optional()
});

export type UpdateOrderDTO = z.infer<typeof orderUpdateSchema>;
