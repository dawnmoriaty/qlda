import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import { ErrPhoneInvalid } from "@api/domain/errors/user.errors";
import { Prettify } from "@api/utils/types";
import z from "zod";

export const addressPropsSchema = z.object({
  phone: z.string().regex(/^\+?[\d\s-]{7,15}$/, ErrPhoneInvalid),
  description: z.string().min(1, "Địa chỉ chi tiết là bắt buộc"),
  district: z.string().min(1, "Quận/Huyện là bắt buộc"),
  ward: z.string().min(1, "Phường/Xã là bắt buộc"),
  province: z.string().min(1, "Quốc gia là bắt buộc")
});

export type AddressProps = z.infer<typeof addressPropsSchema>;

export const addressSchema = basePropsSchema.extend(addressPropsSchema.shape);

export class Address extends BaseEntity<AddressProps> {
  private constructor(addressProps: AddressProps, baseProps?: BaseProps) {
    super(addressProps, baseProps);
  }

  static create(props: AddressProps): Address {
    return new Address(props);
  }

  static fromPrimitives(props: Prettify<BaseProps & AddressProps>): Address {
    const { id, createdAt, updatedAt, ...AddressProps } = props;
    const address = new Address(AddressProps, { id, createdAt, updatedAt } as BaseProps);
    return address;
  }
}
