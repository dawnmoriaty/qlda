import { User } from "@api/domain/entities/User";
import { IUserRepository } from "@api/domain/repositories/IUserRepository";
import { UserConditionDTO } from "@api/infrastructure/validators/user.schemas";
import { Paginated, PagingDTO } from "@api/utils/types";

export class ListUsersUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(
    condition: UserConditionDTO,
    paging: PagingDTO
  ): Promise<Paginated<ReturnType<User["toPrimitives"]>>> {
    const paginated = await this.userRepository.list(condition, paging);
    const primitiveUsers = paginated.data.map((user) => user.toPrimitives());

    return {
      data: primitiveUsers,
      paging: paginated.paging,
      total: paginated.total
    };
  }
}
