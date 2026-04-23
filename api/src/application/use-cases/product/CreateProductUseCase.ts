import { Product } from "@api/domain/entities/Product";
import { IProductRepository } from "@api/domain/repositories/IProductRepository";
import { CreateProductDTO } from "@api/infrastructure/validators/product.schemas";

export class CreateProductUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(input: CreateProductDTO): Promise<Product> {
    const product = await Product.create({
      ...input,
      thumbnail: "",
      configuration: input.configuration ?? {},
      stockQuantity: input.stockQuantity ?? 0
    });
    await this.productRepository.save(product);
    return product;
  }
}
