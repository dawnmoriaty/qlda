import { router, publicProcedure, adminProcedure } from "../trpc";
import { z } from "zod";

import { GetPresignedUploadUrlUseCase } from "@api/application/use-cases/product/image/GetPresignedUploadUrlUseCase";
import { DeleteProductImageUseCase } from "@api/application/use-cases/product/image/DeleteProductImageUseCase";
import { SetProductThumbnailUseCase } from "@api/application/use-cases/product/image/SetProductThumbnailUseCase";
import { AddProductImageUseCase } from "@api/application/use-cases/product/image/AddProductImageUseCase";
import { connect } from "http2";

export const productImageRouter = router({
  getPresignedUploadUrl: adminProcedure
    .input(
      z.object({
        productId: z.string().uuid(),
        filename: z.string(),
        contentType: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const useCase = ctx.container.resolve(
        "getPresignedUploadUrlUseCase"
      ) as GetPresignedUploadUrlUseCase;

      return await useCase.execute(input.productId, input.filename, input.contentType);
    }),

  addImage: adminProcedure
    .input(
      z.object({
        productId: z.string().uuid(),
        imageUrl: z.string().url()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const useCase = ctx.container.resolve("addProductImageUseCase") as AddProductImageUseCase;

      return await useCase.execute(input.productId, input.imageUrl);
    }),

  deleteImage: adminProcedure
    .input(
      z.object({
        productId: z.string().uuid(),
        imageUrl: z.string().url()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const useCase = ctx.container.resolve(
        "deleteProductImageUseCase"
      ) as DeleteProductImageUseCase;
      console.log("deleted!");
      return await useCase.execute(input.productId, input.imageUrl);
    }),

  setThumbnail: adminProcedure
    .input(
      z.object({
        productId: z.string().uuid(),
        imageUrl: z.string().url()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const useCase = ctx.container.resolve(
        "setProductThumbnailUseCase"
      ) as SetProductThumbnailUseCase;

      return await useCase.execute(input.productId, input.imageUrl);
    })
});
