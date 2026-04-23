import { brandPropsSchema, brandSchema } from "@api/domain/entities/Brand";
import z from "zod";

export const brandConditionSchema = brandSchema
  .pick({
    name: true
  })
  .partial();

export type BrandConditionDTO = z.infer<typeof brandConditionSchema>;

export const brandCreateSchema = z.object(brandPropsSchema.shape);

export type CreateBrandDTO = z.infer<typeof brandCreateSchema>;

export const brandUpdateSchema = brandPropsSchema.partial();

export type UpdateBrandDTO = z.infer<typeof brandUpdateSchema>;
