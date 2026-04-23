import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";

export class DeleteCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string, isHard = false): Promise<void> {
    await this.categoryRepository.delete(id, isHard);
  }
}
