import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";
import { Paginated, PagingDTO } from "@api/utils/types";
import { Order } from "@api/domain/entities/Order";
import { OrderConditionDTO } from "@api/infrastructure/validators/order.schemas";

export class ListOrdersUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute(
    condition: OrderConditionDTO,
    paging: PagingDTO
  ): Promise<Paginated<ReturnType<Order["toPrimitives"]>>> {
    const paginated = await this.orderRepository.list(condition, paging);
    const primitiveOrders = paginated.data.map((order) => order.toPrimitives());

    return {
      data: primitiveOrders,
      paging: paginated.paging,
      total: paginated.total
    };
  }
}
