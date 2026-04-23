import { userPropsSchema, userSchema } from "@api/domain/entities/User";
import { addressPropsSchema, addressSchema } from "@api/domain/value-objects/Address";
import z, { string } from "zod";

export const userConditionSchema = userSchema
  .pick({
    role: true,
    status: true
  })
  .extend({ keyword: z.string() })
  .partial();

export type UserConditionDTO = z.infer<typeof userConditionSchema>;

export const userCreateSchema = z.object({
  ...userPropsSchema.shape,
  address: addressPropsSchema.nullish()
});

export type CreateUserDTO = z.infer<typeof userCreateSchema>;

export const userUpdateSchema = z
  .object({
    ...userPropsSchema.shape,
    address: addressPropsSchema
  })
  .partial();

export type UpdateUserDTO = z.infer<typeof userUpdateSchema>;

export const updateProfileSchema = userPropsSchema
  .pick({
    firstName: true,
    lastName: true,
    password: true
  })
  .partial();

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema>;

export const loginSchema = userSchema.pick({
  email: true,
  password: true
});

export const updateAddressSchema = addressPropsSchema.pick({
  phone: true,
  description: true,
  ward: true,
  district: true,
  province: true
});

export type UpdateAddressDTO = z.infer<typeof updateAddressSchema>;

export type LoginDTO = z.infer<typeof loginSchema>;

export const signupSchema = userSchema.pick({
  email: true,
  password: true,
  firstName: true,
  lastName: true
});

export type SignupDTO = z.infer<typeof signupSchema>;
