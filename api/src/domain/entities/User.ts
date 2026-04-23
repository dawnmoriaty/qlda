import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import {
  ErrEmailInvalid,
  ErrPasswordAtLeast6Chars,
  ErrRoleInvalid,
  ErrStatusInvalid
} from "@api/domain/errors/user.errors";
import { Address, AddressProps, addressSchema } from "@api/domain/value-objects/Address";
// import { UserRole, UserStatus } from "@prisma/client";
// import { UserRole } from "@prisma/client";
import z from "zod";
import { hash, compare } from "bcryptjs";
import { Prettify } from "@api/utils/types";

export const USER_ROLES = ["ADMIN", "CUSTOMER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["ACTIVE", "INACTIVE", "DELETED"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const userPropsSchema = z.object({
  email: z.string().email(ErrEmailInvalid),
  password: z.string().min(6, ErrPasswordAtLeast6Chars.message),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(USER_ROLES, ErrRoleInvalid).optional().default("CUSTOMER"),
  status: z.enum(USER_STATUSES, ErrStatusInvalid).optional().default("ACTIVE"),
  address: z.lazy(() => addressSchema).nullable()
});

export type UserProps = z.infer<typeof userPropsSchema>;

export const userSchema = z.object({
  ...userPropsSchema.shape,
  ...basePropsSchema.shape
});

export class User extends BaseEntity<UserProps> {
  private constructor(userProps: UserProps, baseProps?: BaseProps) {
    super(userProps, baseProps);
  }

  static async create(props: UserProps): Promise<User> {
    const { password, ...otherProps } = props;
    const hashedPassword = await hash(password, 10);
    return new User({ password: hashedPassword, ...otherProps });
  }

  static fromPrimitives(props: Prettify<BaseProps & UserProps>): User {
    const { id, createdAt, updatedAt, ...userProps } = props;
    const user = new User(userProps, { id, createdAt, updatedAt } as BaseProps);
    return user;
  }

  async setPassword(password: string) {
    const hashedPassword = await hash(password, 10);
    this.update({ password: hashedPassword });
  }

  setAddress(addressProps: AddressProps): void {
    if (!addressProps) return;
    if (!this._props.address) {
      this._props.address = Address.create(addressProps).toPrimitives();
    } else {
      this._props.address = {
        ...this._props.address,
        ...addressProps
      };
    }
    this.touch();
  }

  async validatePassword(plainPassword: string): Promise<boolean> {
    return await compare(plainPassword, this._props.password);
  }
}
