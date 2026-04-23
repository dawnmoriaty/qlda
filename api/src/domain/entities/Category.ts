import { BaseEntity, BaseProps, basePropsSchema } from "@api/domain/entities/BaseEntity";
import { Prettify } from "@api/utils/types";
import z from "zod";

export const categoryPropsSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional()
});

export type CategoryProps = z.infer<typeof categoryPropsSchema>;

export const categorySchema = basePropsSchema.extend(categoryPropsSchema.shape);

export class Category extends BaseEntity<CategoryProps> {
  private constructor(categoryProps: CategoryProps, baseProps?: Partial<BaseProps>) {
    super(categoryProps, baseProps);
  }

  static async create(props: CategoryProps): Promise<Category> {
    return new Category(props);
  }

  static fromPrimitives(props: Prettify<BaseProps & CategoryProps>): Category {
    const { id, createdAt, updatedAt, ...categoryProps } = props;
    const category = new Category(categoryProps, { id, createdAt, updatedAt } as BaseProps);
    return category;
  }
}
