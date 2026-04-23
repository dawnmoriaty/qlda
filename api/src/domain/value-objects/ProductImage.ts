import { Prettify } from "@api/utils/types";
import z from "zod";
import { v4 as uuidv4 } from "uuid";
import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";

const productImagePropsSchema = z.object({
  url: z.string().url()
});

type ProductImageProps = z.infer<typeof productImagePropsSchema>;

export const productImageSchema = basePropsSchema.extend(productImagePropsSchema.shape);

export class ProductImage extends BaseEntity<ProductImageProps> {
  private constructor(productImageProps: ProductImageProps, baseProps?: BaseProps) {
    super(productImageProps, baseProps);
  }

  static async create(props: ProductImageProps): Promise<ProductImage> {
    return new ProductImage(props);
  }

  static fromPrimitives(productImageProps: Prettify<BaseProps & ProductImageProps>): ProductImage {
    const { id, createdAt, updatedAt, ...props } = productImageProps;
    return new ProductImage(props, { id, createdAt, updatedAt } as BaseProps);
  }
}
