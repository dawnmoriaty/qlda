import { PrismaClient, Brand as PrismaBrand, Prisma } from "@prisma/client";
import { Brand } from "@api/domain/entities/Brand";
import { Nullable, PagingDTO, Paginated } from "@api/utils/types";
import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";
import { BrandConditionDTO } from "@api/infrastructure/validators/brand.schemas";

export class PrismaBrandRepository implements IBrandRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(model: Brand): Promise<void> {
    const data = model.toPrimitives();

    await this.prisma.brand.upsert({
      where: { id: data.id! },
      update: data,
      create: data
    });
  }

  async findById(id: string): Promise<Nullable<Brand>> {
    const record = await this.prisma.brand.findUnique({
      where: { id }
    });

    if (!record) return null;

    return Brand.fromPrimitives(record);
  }

  async list(condition: BrandConditionDTO, paging: PagingDTO): Promise<Paginated<Brand>> {
    const whereCondition: Prisma.BrandWhereInput = {};

    if (condition.name && condition.name.trim() !== "") {
      whereCondition.name = {
        contains: condition.name.trim()
      };
    }

    const total = await this.prisma.brand.count({ where: whereCondition });

    const skip = (paging.page - 1) * paging.limit;

    const items = await this.prisma.brand.findMany({
      where: whereCondition,
      take: paging.limit,
      skip,
      orderBy: { createdAt: "desc" }
    });

    return {
      data: items.map((item) => Brand.fromPrimitives(item)),
      paging,
      total
    };
  }

  async listAll(): Promise<Brand[]> {
    const items = await this.prisma.brand.findMany();
    return items.map(Brand.fromPrimitives);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.brand.delete({ where: { id } });
  }
}
