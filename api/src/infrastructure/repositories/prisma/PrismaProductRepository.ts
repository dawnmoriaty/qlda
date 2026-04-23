import { Prisma, PrismaClient, ProductStatus } from "@prisma/client";
import { Product } from "@api/domain/entities/Product";
import { Nullable, Paginated, PagingDTO, stripUndefined } from "@api/utils/types";
import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { ProductConditionDTO } from "@api/infrastructure/validators/product.schemas";

export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(model: Product): Promise<void> {
    const { productImages, ...data } = model.toPrimitives();

    const imagesData =
      productImages?.map((img) => ({
        id: img.id,
        url: img.url!
      })) ?? [];

    await this.prisma.$transaction(async (tx) => {
      await tx.product.upsert({
        where: { id: data.id! },
        update: data,
        create: data
      });

      await tx.productImage.deleteMany({
        where: { productId: data.id! }
      });

      if (imagesData.length > 0) {
        await tx.productImage.createMany({
          data: imagesData.map((img) => ({
            ...img,
            productId: data.id!
          }))
        });
      }
    });
  }

  async findById(id: string): Promise<Nullable<Product>> {
    const record = await this.prisma.product.findUnique({
      where: { id },
      include: {
        productImages: true
      }
    });

    if (!record) return null;
    return Product.fromPrimitives({
      ...record,
      configuration:
        typeof record.configuration === "string"
          ? JSON.parse(record.configuration)
          : record.configuration ?? {}
    });
  }

  async list(condition: ProductConditionDTO, paging: PagingDTO): Promise<Paginated<Product>> {
    const allowedSortFields = ["price", "createdAt", "title", "discount"] as const;

    type AllowedSortField = (typeof allowedSortFields)[number];

    const { sort = "createdAt", order = "desc", page, limit } = paging;

    function isAllowedSortField(field: string): field is AllowedSortField {
      return allowedSortFields.includes(field as AllowedSortField);
    }

    const safeSort: Prisma.ProductOrderByWithRelationInput = {
      [isAllowedSortField(sort) ? sort : "createdAt"]: order
    };

    const { keyword, sku, ...restCondition } = condition;

    const whereConditions: Prisma.ProductWhereInput[] = [
      { status: { not: ProductStatus.DELETED } },
      { ...restCondition }
    ];

    if (keyword) {
      whereConditions.push({
        OR: [{ title: { contains: keyword } }]
      });
    }

    if (sku) {
      whereConditions.push({
        sku: { contains: sku }
      });
    }

    const whereCondition: Prisma.ProductWhereInput = {
      AND: whereConditions
    };

    const total = await this.prisma.product.count({ where: whereCondition });

    const skip = (page - 1) * limit;

    const items = await this.prisma.product.findMany({
      where: whereCondition,
      include: { productImages: true },
      take: limit,
      skip,
      orderBy: safeSort
    });

    return {
      data: items.map((item) =>
        Product.fromPrimitives({
          ...item,
          configuration:
            typeof item.configuration === "string"
              ? JSON.parse(item.configuration)
              : item.configuration ?? {}
        })
      ),
      paging,
      total
    };
  }

  async delete(id: string, isHard = false): Promise<void> {
    if (isHard) {
      await this.prisma.product.delete({ where: { id } });
    } else {
      await this.prisma.product.update({
        where: { id },
        data: { status: "DELETED" }
      });
    }
  }
}
