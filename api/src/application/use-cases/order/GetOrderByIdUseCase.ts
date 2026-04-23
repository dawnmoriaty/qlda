import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";
import { Order } from "@api/domain/entities/Order";

export class GetOrderByIdUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(id: string): Promise<ReturnType<Order["toPrimitives"]>> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new Error("Order not found");
    }
    return order.toPrimitives();
  }
}
