import { User, UserProps } from "@api/domain/entities/User";
import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { Address } from "@api/domain/value-objects/Address";
import { CreateUserDTO } from "@api/infrastructure/validators/user.schemas";

export class CreateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(input: CreateUserDTO): Promise<User> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("Email already in use");
    }

    const { address, ...userData } = input;
    const user = await User.create({
      ...userData,
      address: address ? Address.create(address).toPrimitives() : null
    });
    await this.userRepository.save(user);
    return user;
  }
}
