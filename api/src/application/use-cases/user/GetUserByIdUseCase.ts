import { User } from "@api/domain/entities/User";
import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { ErrNotFound } from "@api/utils/errors";

export class GetUserByIdUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string): Promise<ReturnType<User["toPrimitives"]>> {
    const userRecord = await this.userRepository.findById(id);

    if (!userRecord) {
      throw ErrNotFound.withMessage(`User Not Found With ID: ${id}`);
    }

    return userRecord.toPrimitives();
  }
}
