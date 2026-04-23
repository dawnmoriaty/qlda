import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import { Prettify } from "@api/utils/types";
import z from "zod";

export const brandPropsSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional()
});

export type BrandProps = z.infer<typeof brandPropsSchema>;

export const brandSchema = basePropsSchema.extend(brandPropsSchema.shape);

export class Brand extends BaseEntity<BrandProps> {
  private constructor(brandProps: BrandProps, baseProps?: Partial<BaseProps>) {
    super(brandProps, baseProps);
  }

  static async create(props: BrandProps): Promise<Brand> {
    return new Brand(props);
  }

  static fromPrimitives(props: Prettify<BaseProps & BrandProps>): Brand {
    const { id, createdAt, updatedAt, ...brandProps } = props;
    const brand = new Brand(brandProps, { id, createdAt, updatedAt } as BaseProps);
    return brand;
  }
}
