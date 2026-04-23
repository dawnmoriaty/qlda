import { BaseProps } from "@/domain/entities/BaseEntity";
import { User } from "@/domain/entities/User";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { UserConditionDTO } from "@/infrastructure/validators/user.schemas";

import { Nullable, Paginated, PagingDTO } from "@/utils/types";
import { PrismaClient, UserStatus } from "@prisma/client";

export class PrismaUserRepository implements IUserRepository {
  constructor(protected readonly prisma: PrismaClient) {}

  async save(model: User): Promise<void> {
    const data = model.toPrimitives();
    const { address, ...userData } = data;

    await this.prisma.$transaction(async (tx) => {
      await tx.user.upsert({
        where: { id: userData.id! },
        update: userData,
        create: userData
      });

      if (address) {
        await tx.address.upsert({
          where: { id: address.id },
          update: address,
          create: {
            ...address,
            userId: userData.id!
          }
        });
      }
    });
  }

  async findById(id: string): Promise<Nullable<User>> {
    const record = await this.prisma.user.findUnique({
      where: { id },
      include: { address: true }
    });
    if (!record || record.status === "DELETED") return null;
    return User.fromPrimitives(record);
  }

  async findByEmail(email: string): Promise<Nullable<User>> {
    const record = await this.prisma.user.findUnique({
      where: { email },
      include: { address: true }
    });
    if (!record) return null;
    return User.fromPrimitives(record);
  }

  async list(condition: UserConditionDTO, paging: PagingDTO): Promise<Paginated<User>> {
    const whereCondition = {
      AND: [
        { status: { not: UserStatus.DELETED } },
        ...(condition.keyword ? [{ email: { contains: condition.keyword } }] : [])
        // Include other condition fields directly if needed:
        // e.g., { role: condition.role } if provided
      ]
    };

    const total = await this.prisma.user.count({ where: whereCondition });

    const skip = (paging.page - 1) * paging.limit;

    const items = await this.prisma.user.findMany({
      where: whereCondition,
      include: { address: true },
      take: paging.limit,
      skip,
      orderBy: { createdAt: "desc" }
    });

    return {
      data: items.map(User.fromPrimitives),
      paging,
      total
    };
  }

  async delete(id: string, isHard: boolean): Promise<void> {
    isHard
      ? await this.prisma.user.delete({ where: { id } })
      : await this.prisma.user.update({ where: { id }, data: { status: "DELETED" } });
  }
}
