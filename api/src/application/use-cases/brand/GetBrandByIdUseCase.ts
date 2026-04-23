import { Brand } from "@api/domain/entities/Brand";
import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";
import { ErrNotFound } from "@api/utils/errors";

export class GetBrandByIdUseCase {
  constructor(private brandRepository: IBrandRepository) {}

  async execute(id: string): Promise<ReturnType<Brand["toPrimitives"]>> {
    const brandRecord = await this.brandRepository.findById(id);

    if (!brandRecord) {
      throw ErrNotFound.withMessage(`Brand Not Found With ID: ${id}`);
    }

    return brandRecord.toPrimitives();
  }
}
