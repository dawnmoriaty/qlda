import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { ProductImage } from "@api/domain/value-objects/ProductImage";
import { ErrNotFound } from "@api/utils/errors";

export class AddProductImageUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(productId: string, imageUrl: string): Promise<void> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${productId}`);
    }

    product.addImage(await ProductImage.create({ url: imageUrl }));
    await this.productRepository.save(product);
  }
}
