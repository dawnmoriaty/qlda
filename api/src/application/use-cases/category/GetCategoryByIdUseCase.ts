import { Category } from "@api/domain/entities/Category";
import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";
import { ErrNotFound } from "@api/utils/errors";

export class GetCategoryByIdUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string): Promise<ReturnType<Category["toPrimitives"]>> {
    const categoryRecord = await this.categoryRepository.findById(id);

    if (!categoryRecord) {
      throw ErrNotFound.withMessage(`Category Not Found With ID: ${id}`);
    }

    return categoryRecord.toPrimitives();
  }
}
