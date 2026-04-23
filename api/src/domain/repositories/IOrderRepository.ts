import { Order, OrderProps } from "@api/domain/entities/Order";
import { IBaseRepository } from "@api/domain/repositories/IBaseRepository";
import { OrderConditionDTO } from "@api/infrastructure/validators/order.schemas";

export interface IOrderRepository extends IBaseRepository<Order, OrderProps, OrderConditionDTO> {}
