import { categoryPropsSchema, categorySchema } from "@api/domain/entities/Category";
import z from "zod";

export const categoryConditionSchema = categorySchema
  .pick({
    name: true
  })
  .partial();

export type CategoryConditionDTO = z.infer<typeof categoryConditionSchema>;

export const categoryCreateSchema = z.object(categoryPropsSchema.shape);

export type CreateCategoryDTO = z.infer<typeof categoryCreateSchema>;

export const categoryUpdateSchema = categoryPropsSchema.partial();

export type UpdateCategoryDTO = z.infer<typeof categoryUpdateSchema>;
