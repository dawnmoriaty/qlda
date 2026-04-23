import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { IProductImageService } from "@api/domain/services/IProductImageService";
import { ErrNotFound } from "@api/utils/errors";

export class DeleteProductImageUseCase {
  constructor(
    private productRepository: IProductRepository,
    private productImageService: IProductImageService
  ) {}

  async execute(productId: string, imageUrl: string): Promise<void> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${productId}`);
    }

    const filename = imageUrl.split("/").pop();
    if (!filename) throw new Error("Invalid image URL");

    await this.productImageService.deleteImage(productId, filename);
    product.removeImage(imageUrl);
    await this.productRepository.save(product);
  }
}
