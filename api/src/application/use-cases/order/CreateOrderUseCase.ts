import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";
import { CreateOrderDTO } from "@api/infrastructure/validators/order.schemas";
import { Order } from "@api/domain/entities/Order";
import { OrderItem } from "@api/domain/value-objects/OrderItem";
import { IProductRepository } from "@api/domain/repositories/IProductRepository";

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productRepository: IProductRepository
  ) {}

  async execute(input: CreateOrderDTO): Promise<ReturnType<Order["toPrimitives"]>> {
    const items: ReturnType<OrderItem["toPrimitives"]>[] = [];
    let total = 0;

    for (const itemInput of input.items) {
      const product = await this.productRepository.findById(itemInput.productId);
      if (!product) throw new Error("Product not found");

      const orderItem = OrderItem.create({
        productId: product.id,
        quantity: itemInput.quantity,
        price: product.entityProps.price * (1 - product.entityProps.discount / 100)
      }).toPrimitives();

      total += orderItem.price * orderItem.quantity;
      items.push(orderItem);
    }

    const order = await Order.create({
      userId: input.userId,
      status: "PENDING",
      total,
      shippingAddress: input.shippingAddress,
      items
    });

    await this.orderRepository.save(order);

    return order.toPrimitives();
  }
}
