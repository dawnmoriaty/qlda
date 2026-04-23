import { createContainer, asFunction, asValue, InjectionMode, asClass } from "awilix";
import { PrismaClient } from "@prisma/client";
import { PrismaUserRepository } from "@api/infrastructure/repositories/prisma/PrismaUserRepository";
import { CreateUserUseCase } from "@api/application/use-cases/user/CreateUserUseCase";
import { GetUserByIdUseCase } from "@api/application/use-cases/user/GetUserByIdUseCase";
import { UpdateUserUseCase } from "@api/application/use-cases/user/UpdateUserUseCase";
import { DeleteUserUseCase } from "@api/application/use-cases/user/DeleteUserUseCase";
import { ListUsersUseCase } from "@api/application/use-cases/user/ListUsersUseCase";
import { CreateCategoryUseCase } from "@api/application/use-cases/category/CreateCategoryUseCase";
import { GetCategoryByIdUseCase } from "@api/application/use-cases/category/GetCategoryByIdUseCase";
import { UpdateCategoryUseCase } from "@api/application/use-cases/category/UpdateCategoryUseCase";
import { DeleteCategoryUseCase } from "@api/application/use-cases/category/DeleteCategoryUseCase";
import { ListCategoriesUseCase } from "@api/application/use-cases/category/ListCategoriesUseCase";
import { PrismaCategoryRepository } from "@api/infrastructure/repositories/prisma/PrismaCategoryRepository";
import { ListProductsUseCase } from "@api/application/use-cases/product/ListProductsUseCase";
import { PrismaProductRepository } from "@api/infrastructure/repositories/prisma/PrismaProductRepository";
import { CreateProductUseCase } from "@api/application/use-cases/product/CreateProductUseCase";
import { GetProductByIdUseCase } from "@api/application/use-cases/product/GetProductByIdUseCase";
import { UpdateProductUseCase } from "@api/application/use-cases/product/UpdateProductUseCase";
import { DeleteProductUseCase } from "@api/application/use-cases/product/DeleteProductUseCase";
import { GetPresignedUploadUrlUseCase } from "@api/application/use-cases/product/image/GetPresignedUploadUrlUseCase";
import { AddProductImageUseCase } from "@api/application/use-cases/product/image/AddProductImageUseCase";
import { DeleteProductImageUseCase } from "@api/application/use-cases/product/image/DeleteProductImageUseCase";
import { SetProductThumbnailUseCase } from "@api/application/use-cases/product/image/SetProductThumbnailUseCase";
import { GetBrandByIdUseCase } from "@api/application/use-cases/brand/GetBrandByIdUseCase";
import { CreateBrandUseCase } from "@api/application/use-cases/brand/CreateBrandUseCase";
import { UpdateBrandUseCase } from "@api/application/use-cases/brand/UpdateBrandUseCase";
import { DeleteBrandUseCase } from "@api/application/use-cases/brand/DeleteBrandUseCase";
import { ListBrandsUseCase } from "@api/application/use-cases/brand/ListBrandsUseCase";
import { MinioProductImageService } from "@api/infrastructure/services/minio/MinioProductImageService";
import { config } from "@api/configs/config";
import { LoginUseCase } from "@api/application/use-cases/user/auth/LoginUseCase";
import { RegisterUseCase } from "../application/use-cases/user/auth/RegisterUseCase";
import { PrismaOrderRepository } from "@api/infrastructure/repositories/prisma/PrismaOrderRepository";
import { CreateOrderUseCase } from "@api/application/use-cases/order/CreateOrderUseCase";
import { GetOrderByIdUseCase } from "@api/application/use-cases/order/GetOrderByIdUseCase";
import { ListOrdersUseCase } from "@api/application/use-cases/order/ListOrdersUseCase";
import { DeleteOrderUseCase } from "@api/application/use-cases/order/DeleteOrderUseCase";
import { UpdateOrderUseCase } from "@api/application/use-cases/order/UpdateOrderUseCase";
import { PrismaBrandRepository } from "@api/infrastructure/repositories/prisma/PrismaBrandRepository";

const prisma = new PrismaClient();

const minioImageService = new MinioProductImageService(config.storage);

const container = createContainer({ injectionMode: InjectionMode.CLASSIC });

container.register({
  prisma: asValue(prisma)
});

container.register({
  productImageService: asValue(minioImageService)
});

container.register({
  userRepository: asClass(PrismaUserRepository).singleton(),
  categoryRepository: asClass(PrismaCategoryRepository).singleton(),
  brandRepository: asClass(PrismaBrandRepository).singleton(),
  productRepository: asClass(PrismaProductRepository).singleton(),
  orderRepository: asClass(PrismaOrderRepository).singleton()
});

container.register({
  createUserUseCase: asClass(CreateUserUseCase).scoped(),
  getUserByIdUseCase: asClass(GetUserByIdUseCase).scoped(),
  updateUserUseCase: asClass(UpdateUserUseCase).scoped(),
  deleteUserUseCase: asClass(DeleteUserUseCase).scoped(),
  listUsersUseCase: asClass(ListUsersUseCase).scoped(),
  loginUseCase: asClass(LoginUseCase).scoped(),
  registerUseCase: asClass(RegisterUseCase).scoped()
});

container.register({
  createCategoryUseCase: asClass(CreateCategoryUseCase).scoped(),
  getCategoryByIdUseCase: asClass(GetCategoryByIdUseCase).scoped(),
  updateCategoryUseCase: asClass(UpdateCategoryUseCase).scoped(),
  deleteCategoryUseCase: asClass(DeleteCategoryUseCase).scoped(),
  listCategoriesUseCase: asClass(ListCategoriesUseCase).scoped()
});

container.register({
  createBrandUseCase: asClass(CreateBrandUseCase).scoped(),
  getBrandByIdUseCase: asClass(GetBrandByIdUseCase).scoped(),
  updateBrandUseCase: asClass(UpdateBrandUseCase).scoped(),
  deleteBrandUseCase: asClass(DeleteBrandUseCase).scoped(),
  listBrandsUseCase: asClass(ListBrandsUseCase).scoped()
});

container.register({
  createProductUseCase: asClass(CreateProductUseCase).scoped(),
  getProductByIdUseCase: asClass(GetProductByIdUseCase).scoped(),
  updateProductUseCase: asClass(UpdateProductUseCase).scoped(),
  deleteProductUseCase: asClass(DeleteProductUseCase).scoped(),
  listProductsUseCase: asClass(ListProductsUseCase).scoped()
});

container.register({
  getPresignedUploadUrlUseCase: asClass(GetPresignedUploadUrlUseCase).scoped(),
  addProductImageUseCase: asClass(AddProductImageUseCase).scoped(),
  deleteProductImageUseCase: asClass(DeleteProductImageUseCase).scoped(),
  setProductThumbnailUseCase: asClass(SetProductThumbnailUseCase).scoped()
});

container.register({
  createOrderUseCase: asClass(CreateOrderUseCase).scoped(),
  getOrderByIdUseCase: asClass(GetOrderByIdUseCase).scoped(),
  listOrdersUseCase: asClass(ListOrdersUseCase).scoped(),
  updateOrderUseCase: asClass(UpdateOrderUseCase).scoped(),
  deleteOrderUseCase: asClass(DeleteOrderUseCase).scoped()
});

export { container };
