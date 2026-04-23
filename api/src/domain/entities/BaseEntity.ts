import { Prettify } from "@api/utils/types";
import { v4 as uuidv4 } from "uuid";
import z from "zod";

export const basePropsSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date()
});

export type BaseProps = z.infer<typeof basePropsSchema>;

export abstract class BaseEntity<TProps> {
  protected readonly _id: string;
  protected readonly _createdAt: Date;
  protected _updatedAt: Date;
  protected _props: TProps;

  constructor(props: TProps, baseProps?: Partial<BaseProps>) {
    this._id = baseProps?.id ?? uuidv4();
    this._createdAt = baseProps?.createdAt ?? new Date();
    this._updatedAt = baseProps?.updatedAt ?? new Date();
    this._props = props;
  }

  get id(): string {
    return this._id;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get entityProps(): TProps {
    return this._props;
  }

  toPrimitives(): Prettify<TProps & BaseProps> {
    return {
      ...this._props,
      id: this._id,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt
    };
  }

  update(updates: Partial<TProps>): this {
    this._props = { ...this._props, ...updates };
    return this.touch();
  }

  touch(): this {
    this._updatedAt = new Date();
    return this;
  }
}
