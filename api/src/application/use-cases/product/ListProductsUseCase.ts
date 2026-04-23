import { Product } from "@api/domain/entities/Product";
import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { ProductConditionDTO } from "@api/infrastructure/validators/product.schemas";
import { Paginated, PagingDTO } from "@api/utils/types";

export class ListProductsUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(
    condition: ProductConditionDTO,
    paging: PagingDTO
  ): Promise<Paginated<ReturnType<Product["toPrimitives"]>>> {
    const paginated = await this.productRepository.list(condition, paging);
    const primitiveProducts = paginated.data.map((product) => product.toPrimitives());

    return {
      data: primitiveProducts,
      paging: paginated.paging,
      total: paginated.total
    };
  }
}
