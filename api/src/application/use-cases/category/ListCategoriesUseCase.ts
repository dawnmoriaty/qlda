import { Category } from "@api/domain/entities/Category";
import { ICategoryRepository } from "@api/domain/repositories/ICategoryRepository";
import { CategoryConditionDTO } from "@api/infrastructure/validators/category.schemas";
import { Paginated, PagingDTO } from "@api/utils/types";

export class ListCategoriesUseCase {
  constructor(private categoryRepository: ICategoryRepository) {}

  async execute(
    condition: CategoryConditionDTO,
    paging: PagingDTO
  ): Promise<Paginated<ReturnType<Category["toPrimitives"]>>> {
    const paginated = await this.categoryRepository.list(condition, paging);
    const primitiveCategory = paginated.data.map((category) => category.toPrimitives());

    return {
      data: primitiveCategory,
      paging: paginated.paging,
      total: paginated.total
    };
  }
}
