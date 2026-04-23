import { Brand } from "@api/domain/entities/Brand";
import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";
import { BrandConditionDTO } from "@api/infrastructure/validators/brand.schemas";
import { Paginated, PagingDTO } from "@api/utils/types";

export class ListBrandsUseCase {
  constructor(private brandRepository: IBrandRepository) {}

  async execute(
    condition: BrandConditionDTO,
    paging: PagingDTO
  ): Promise<Paginated<ReturnType<Brand["toPrimitives"]>>> {
    const paginated = await this.brandRepository.list(condition, paging);
    const primitiveBrand = paginated.data.map((Brand) => Brand.toPrimitives());

    return {
      data: primitiveBrand,
      paging: paginated.paging,
      total: paginated.total
    };
  }
}
