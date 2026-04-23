import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { ErrNotFound } from "@api/utils/errors";

export class SetProductThumbnailUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(productId: string, imageUrl: string): Promise<void> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${productId}`);
    }

    product.setThumbnail(imageUrl);
    await this.productRepository.save(product);
  }
}
