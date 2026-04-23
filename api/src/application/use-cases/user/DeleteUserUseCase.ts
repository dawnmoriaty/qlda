import { IUserRepository } from "@api/domain/repositories/IUserRepository";

export class DeleteUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string, isHard = false): Promise<void> {
    await this.userRepository.delete(id, isHard);
  }
}
