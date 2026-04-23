export interface IProductImageService {
  uploadImage(
    productId: string,
    imageBuffer: Buffer,
    filename: string,
    contentType: string
  ): Promise<string>;

  deleteImage(productId: string, filename: string): Promise<void>;

  getImageUrl(productId: string, filename: string): Promise<string>;

  getPresignedUploadUrl(
    productId: string,
    filename: string,
    contentType: string
  ): Promise<{
    url: string;
    objectUrl: string;
  }>;
}
