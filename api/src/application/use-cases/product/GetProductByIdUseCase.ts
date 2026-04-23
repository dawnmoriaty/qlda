import { Product } from "@api/domain/entities/Product";
import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { ErrNotFound } from "@api/utils/errors";

export class GetProductByIdUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(id: string): Promise<ReturnType<Product["toPrimitives"]>> {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${id}`);
    }

    return product.toPrimitives();
  }
}
