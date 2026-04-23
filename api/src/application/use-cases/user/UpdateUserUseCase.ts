import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { Address } from "@api/domain/value-objects/Address";
import { UpdateUserDTO } from "@api/infrastructure/validators/user.schemas";
import { ErrNotFound } from "@api/utils/errors";

export class UpdateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: string, input: UpdateUserDTO): Promise<void> {
    const { address, password, ...userData } = input;

    const userRecord = await this.userRepository.findById(id);

    if (!userRecord) {
      throw ErrNotFound.withMessage(`User Not Found With ID: ${id}`);
    }

    userRecord.update({ ...userData });
    if (password) {
      await userRecord.setPassword(password);
    }
    if (address) {
      userRecord.setAddress(address);
    }
    await this.userRepository.save(userRecord);
  }
}
