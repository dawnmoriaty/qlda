import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { LoginDTO } from "@api/infrastructure/validators/user.schemas";
import { signToken } from "@api/utils/jwt";

export class LoginUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(input: LoginDTO) {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user || !(await user.validatePassword(input.password))) {
      throw new Error("Invalid credentials");
    }
    if (user.entityProps.status !== "ACTIVE") {
      throw new Error("User has been deleted or inactivated");
    }

    const token = signToken({
      id: user.id,
      email: user.entityProps.email,
      role: user.entityProps.role
    });

    return { token, user: user.toPrimitives() };
  }
}
