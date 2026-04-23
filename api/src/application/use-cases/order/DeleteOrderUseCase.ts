import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";

export class DeleteOrderUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(id: string, isHard = false): Promise<void> {
    await this.orderRepository.delete(id, isHard);
  }
}
