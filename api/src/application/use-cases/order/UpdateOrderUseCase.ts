import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";
import { OrderStatus } from "@api/domain/entities/Order";

export class UpdateOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(id: string, status: OrderStatus): Promise<void> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new Error("Order not found");
    }

    order.updateStatus(status);

    await this.orderRepository.save(order);
  }
}
