import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { UpdateProductDTO } from "@api/infrastructure/validators/product.schemas";
import { ErrNotFound } from "@api/utils/errors";

export class UpdateProductUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(id: string, input: UpdateProductDTO): Promise<void> {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${id}`);
    }

    product.update({ ...input });

    await this.productRepository.save(product);
  }
}
