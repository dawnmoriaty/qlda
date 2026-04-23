import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { IProductImageService } from "@api/domain/services/IProductImageService";
import { ErrNotFound } from "@api/utils/errors";

export class GetPresignedUploadUrlUseCase {
  constructor(
    private productRepository: IProductRepository,
    private productImageService: IProductImageService
  ) {}

  async execute(
    productId: string,
    filename: string,
    contentType: string
  ): Promise<{
    uploadUrl: string;
    imageUrl: string;
  }> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw ErrNotFound.withMessage(`Product Not Found With ID: ${productId}`);
    }

    const { url: uploadUrl, objectUrl: imageUrl } =
      await this.productImageService.getPresignedUploadUrl(productId, filename, contentType);

    return { uploadUrl, imageUrl };
  }
}
