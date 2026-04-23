import { IBaseRepository } from "@api/domain/repositories/IBaseRepository";
import { Brand, BrandProps } from "@api/domain/entities/Brand";
import { BrandConditionDTO } from "@api/infrastructure/validators/brand.schemas";

export interface IBrandRepository extends IBaseRepository<Brand, BrandProps, BrandConditionDTO> {
  listAll(): Promise<Brand[]>;
}
