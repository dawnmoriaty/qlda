import { Product, ProductProps } from "@api/domain/entities/Product";
import { IBaseRepository } from "@api/domain/repositories/IBaseRepository";
import { ProductConditionDTO } from "@api/infrastructure/validators/product.schemas";

export interface IProductRepository
  extends IBaseRepository<Product, ProductProps, ProductConditionDTO> {}
