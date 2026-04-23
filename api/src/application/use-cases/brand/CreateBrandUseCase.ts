import { Brand } from "@api/domain/entities/Brand";
import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";
import { CreateBrandDTO } from "@api/infrastructure/validators/brand.schemas";

export class CreateBrandUseCase {
  constructor(private brandRepository: IBrandRepository) {}

  async execute(input: CreateBrandDTO): Promise<Brand> {
    const brand = await Brand.create(input);
    await this.brandRepository.save(brand);
    return brand;
  }
}
