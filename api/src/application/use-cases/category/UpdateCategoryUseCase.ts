import { Category } from "@api/domain/entities/Category";
import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";
import { UpdateCategoryDTO } from "@api/infrastructure/validators/category.schemas";
import { ErrNotFound } from "@api/utils/errors";

export class UpdateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(id: string, input: UpdateCategoryDTO): Promise<Category> {
    const category = await this.categoryRepository.findById(id);

    if (!category) {
      throw ErrNotFound.withMessage(`Category Not Found With ID: ${id}`);
    }

    category.update({ ...input });

    await this.categoryRepository.save(category);
    return category;
  }
}
