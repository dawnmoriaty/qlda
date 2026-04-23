import { Brand } from "@api/domain/entities/Brand";
import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";
import { UpdateBrandDTO } from "@api/infrastructure/validators/brand.schemas";
import { ErrNotFound } from "@api/utils/errors";

export class UpdateBrandUseCase {
  constructor(private brandRepository: IBrandRepository) {}

  async execute(id: string, input: UpdateBrandDTO): Promise<Brand> {
    const Brand = await this.brandRepository.findById(id);

    if (!Brand) {
      throw ErrNotFound.withMessage(`Brand Not Found With ID: ${id}`);
    }

    Brand.update({ ...input });

    await this.brandRepository.save(Brand);
    return Brand;
  }
}
