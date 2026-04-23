import { Prisma, PrismaClient, OrderStatus } from "@prisma/client";
import { Order } from "@api/domain/entities/Order";
import { Nullable, Paginated, PagingDTO } from "@api/utils/types";
import { IOrderRepository } from "@api/domain/repositories/IOrderRepository";
import { OrderConditionDTO } from "@api/infrastructure/validators/order.schemas";

export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(model: Order): Promise<void> {
    const { items, ...orderData } = model.toPrimitives();

    await this.prisma.order.upsert({
      where: { id: orderData.id },
      update: {
        ...orderData,
        shippingAddress: orderData.shippingAddress ?? ""
      },
      create: {
        ...orderData,
        shippingAddress: orderData.shippingAddress ?? "",
        items: {
          create:
            items?.map((item) => ({
              id: item.id,
              productId: item.productId,
              quantity: item.quantity,
              price: item.price
            })) ?? []
        }
      }
    });
  }

  async findById(id: string): Promise<Nullable<Order>> {
    const record = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!record) return null;

    return Order.fromPrimitives({
      ...record,
      items: record.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt
      }))
    });
  }

  async list(condition: OrderConditionDTO, paging: PagingDTO): Promise<Paginated<Order>> {
    const allowedSortFields = ["createdAt", "total"] as const;
    type AllowedSortField = (typeof allowedSortFields)[number];

    const { sort = "createdAt", order = "desc", page, limit } = paging;

    function isAllowedSortField(field: string): field is AllowedSortField {
      return allowedSortFields.includes(field as AllowedSortField);
    }

    const safeSort: Prisma.OrderOrderByWithRelationInput = {
      [isAllowedSortField(sort) ? sort : "createdAt"]: order
    };

    const whereCondition: Prisma.OrderWhereInput = {
      ...condition
    };

    const total = await this.prisma.order.count({ where: whereCondition });
    const skip = (page - 1) * limit;

    const orders = await this.prisma.order.findMany({
      where: whereCondition,
      include: { items: true },
      take: limit,
      skip,
      orderBy: safeSort
    });

    return {
      data: orders.map((order) =>
        Order.fromPrimitives({
          ...order,
          items: order.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt
          }))
        })
      ),
      paging,
      total
    };
  }

  async delete(id: string, isHard = false): Promise<void> {
    if (isHard) {
      await this.prisma.order.delete({ where: { id } });
    } else {
      await this.prisma.order.update({
        where: { id },
        data: { status: OrderStatus.CANCELLED }
      });
    }
  }
}
