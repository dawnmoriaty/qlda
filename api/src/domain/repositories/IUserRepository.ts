import { User, UserProps } from "@api/domain/entities/User";
import { IBaseRepository } from "@api/domain/repositories/IBaseRepository";
import { UserConditionDTO } from "@api/infrastructure/validators/user.schemas";
import { Nullable, Paginated, PagingDTO } from "@api/utils/types";

export interface IUserRepository extends IBaseRepository<User, UserProps, UserConditionDTO> {
  save(user: User): Promise<void>;
  findById(id: string): Promise<Nullable<User>>;
  findByEmail(email: string): Promise<Nullable<User>>;
  list(condition: UserConditionDTO, paging: PagingDTO): Promise<Paginated<User>>;
  delete(id: string, isHard: boolean): Promise<void>;
}
