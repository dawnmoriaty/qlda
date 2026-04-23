import { IProductRepository } from "@api/domain/repositories/IProductRepository";

export class DeleteProductUseCase {
  constructor(private productRepository: IProductRepository) {}

  async execute(id: string, isHard = false): Promise<void> {
    await this.productRepository.delete(id, isHard);
  }
}
