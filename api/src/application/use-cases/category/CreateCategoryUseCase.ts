import { Category } from "@api/domain/entities/Category";
import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";
import { CreateCategoryDTO } from "@api/infrastructure/validators/category.schemas";

export class CreateCategoryUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(input: CreateCategoryDTO): Promise<Category> {
    const category = await Category.create(input);
    await this.categoryRepository.save(category);
    return category;
  }
}
