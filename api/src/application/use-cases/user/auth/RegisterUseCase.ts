import { User } from "@api/domain/entities/User";
import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { SignupDTO } from "@api/infrastructure/validators/user.schemas";

export class RegisterUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(input: SignupDTO) {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("Email already in use");
    }

    const user = await User.create({
      email: input.email,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
      role: "CUSTOMER",
      status: "ACTIVE",
      address: null
    });

    this.userRepository.save(user);
  }
}
