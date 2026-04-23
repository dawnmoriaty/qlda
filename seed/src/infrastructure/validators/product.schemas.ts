import { productPropsSchema, productSchema } from "@/domain/entities/Product";
import z from "zod";

export const productConditionSchema = productSchema
  .pick({
    id: true,
    categoryId: true,
    title: true,
    status: true,
    sku: true
  })
  .partial()
  .extend({
    keyword: z.string().optional()
  });

export type ProductConditionDTO = z.infer<typeof productConditionSchema>;

export const productCreateSchema = productPropsSchema.omit({
  thumbnail: true,
  productImages: true
});

export type CreateProductDTO = z.infer<typeof productCreateSchema>;

export const ProductUpdateSchema = productPropsSchema
  .omit({
    thumbnail: true,
    productImages: true
  })
  .partial();

export type UpdateProductDTO = z.infer<typeof ProductUpdateSchema>;
