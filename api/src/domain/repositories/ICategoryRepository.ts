import { IBaseRepository } from "@api/domain/repositories/IBaseRepository";
import { Category, CategoryProps } from "@api/domain/entities/Category";
import { CategoryConditionDTO } from "@api/infrastructure/validators/category.schemas";

export interface ICategoryRepository
  extends IBaseRepository<Category, CategoryProps, CategoryConditionDTO> {
  listAll(): Promise<Category[]>;
}
