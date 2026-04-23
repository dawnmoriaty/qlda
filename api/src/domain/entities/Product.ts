import z from "zod";
import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import { Prettify } from "@api/utils/types";
import { ProductImage, productImageSchema } from "@api/domain/value-objects/ProductImage";

export const PRODUCT_STATUSES = ["ACTIVE", "INACTIVE", "DELETED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const productPropsSchema = z.object({
  sku: z.string().min(1),
  title: z.string().min(1),
  price: z.number().nonnegative(),
  discount: z.number().nonnegative(),
  description: z.string().nullish(),
  thumbnail: z.string(),
  stockQuantity: z.number().int().nonnegative(),
  configuration: z.record(z.any()).optional(),
  status: z.enum(PRODUCT_STATUSES),
  categoryId: z.string().uuid(),
  brandId: z.string().uuid(),
  productImages: z.array(z.lazy(() => productImageSchema)).optional()
});

export type ProductProps = z.infer<typeof productPropsSchema>;

export const productSchema = basePropsSchema.extend(productPropsSchema.shape);

export class Product extends BaseEntity<ProductProps> {
  private constructor(productProps: ProductProps, baseProps?: Partial<BaseProps>) {
    super(productProps, baseProps);
  }

  static async create(props: ProductProps): Promise<Product> {
    return new Product(props);
  }

  static fromPrimitives(props: Prettify<ProductProps & BaseProps>): Product {
    const { id, createdAt, updatedAt, ...productProps } = props;
    return new Product(productProps, { id, createdAt, updatedAt } as BaseProps);
  }

  updateConfiguration(newConfig: Record<string, any>): void {
    this._props.configuration = { ...newConfig };
  }

  addImage(newImage: ProductImage): void {
    if (!this._props.productImages) {
      this._props.productImages = [];
    }
    this._props.productImages.push(newImage.toPrimitives());
  }

  removeImage(imageUrl: string): void {
    if (!this._props.productImages) return;
    this._props.productImages = this._props.productImages.filter((img) => img.url !== imageUrl);
  }

  setThumbnail(url: string) {
    this._props.thumbnail = url;
  }
}
