import { PrismaClient, Category as PrismaCategory, Prisma } from "@prisma/client";
import { Category } from "@api/domain/entities/Category";
import { Nullable, PagingDTO, Paginated } from "@api/utils/types";
import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";
import { CategoryConditionDTO } from "@api/infrastructure/validators/category.schemas";

export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(model: Category): Promise<void> {
    const data = model.toPrimitives();

    await this.prisma.category.upsert({
      where: { id: data.id! },
      update: data,
      create: data
    });
  }

  async findById(id: string): Promise<Nullable<Category>> {
    const record = await this.prisma.category.findUnique({
      where: { id }
    });

    if (!record) return null;

    return Category.fromPrimitives(record);
  }

  async list(condition: CategoryConditionDTO, paging: PagingDTO): Promise<Paginated<Category>> {
    const whereCondition: Prisma.CategoryWhereInput = {};

    if (condition.name && condition.name.trim() !== "") {
      whereCondition.name = {
        contains: condition.name.trim()
      };
    }

    const total = await this.prisma.category.count({ where: whereCondition });

    const skip = (paging.page - 1) * paging.limit;

    const items = await this.prisma.category.findMany({
      where: whereCondition,
      take: paging.limit,
      skip,
      orderBy: { createdAt: "desc" }
    });

    return {
      data: items.map((item) => Category.fromPrimitives(item)),
      paging,
      total
    };
  }

  async listAll(): Promise<Category[]> {
    const items = await this.prisma.category.findMany();
    return items.map(Category.fromPrimitives);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }
}
