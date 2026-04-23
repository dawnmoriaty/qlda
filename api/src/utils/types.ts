import z from "zod";

export type Nullable<T> = T | null;

export function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export const pagingDTOSchema = z.object({
  page: z.coerce.number().min(1, { message: "Page number must be at least 1" }).default(1),
  limit: z.coerce.number().min(1, { message: "Limit must be at least 1" }).max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).optional().default("desc")
});

export type PagingDTO = z.infer<typeof pagingDTOSchema> & { total?: number };

export type Paginated<E> = {
  data: E[];
  paging: PagingDTO;
  total: number;
};
