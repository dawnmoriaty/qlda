import z from "zod";
import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import { Prettify } from "@api/utils/types";
import { OrderItem, orderItemSchema } from "@api/domain/value-objects/OrderItem";

// Status enum
export const ORDER_STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Order props schema
export const orderPropsSchema = z.object({
  userId: z.string().uuid(),
  status: z.enum(ORDER_STATUSES).default("PENDING"),
  total: z.number().nonnegative(),
  shippingAddress: z.string(),
  items: z.array(z.lazy(() => orderItemSchema)).default([])
});

export type OrderProps = z.infer<typeof orderPropsSchema>;

// Extended full schema
export const orderSchema = basePropsSchema.extend(orderPropsSchema.shape);

export class Order extends BaseEntity<OrderProps> {
  private constructor(orderProps: OrderProps, baseProps?: Partial<BaseProps>) {
    super(orderProps, baseProps);
  }

  static async create(props: OrderProps): Promise<Order> {
    return new Order(props);
  }

  static fromPrimitives(props: Prettify<OrderProps & BaseProps>): Order {
    const { id, createdAt, updatedAt, ...orderProps } = props;
    return new Order(orderProps, { id, createdAt, updatedAt } as BaseProps);
  }

  addItem(item: OrderItem): void {
    this._props.items.push(item.toPrimitives());
    this._props.total = this._props.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  removeItem(itemId: string): void {
    this._props.items = this._props.items.filter((item) => item.id !== itemId);
    this._props.total = this._props.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  updateStatus(newStatus: OrderStatus): void {
    this._props.status = newStatus;
  }

  updateShippingAddress(newAddress: string): void {
    this._props.shippingAddress = newAddress;
  }
}
