import z from "zod";
import { Prettify } from "@api/utils/types";
import { BaseEntity, basePropsSchema } from "@api/domain/entities/BaseEntity";

export const orderItemPropsSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative()
});

export type OrderItemProps = z.infer<typeof orderItemPropsSchema>;

export const orderItemSchema = basePropsSchema.extend(orderItemPropsSchema.shape);

export class OrderItem extends BaseEntity<OrderItemProps> {
  constructor(private readonly props: OrderItemProps) {
    super(props);
  }

  static create(props: OrderItemProps): OrderItem {
    return new OrderItem(props);
  }
}
