import { IBrandRepository } from "@api/domain/repositories/IBrandRepository";

export class DeleteBrandUseCase {
  constructor(private brandRepository: IBrandRepository) {}

  async execute(id: string, isHard = false): Promise<void> {
    await this.brandRepository.delete(id, isHard);
  }
}
