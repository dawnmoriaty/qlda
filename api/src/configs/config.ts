import type { SignOptions, VerifyOptions } from "jsonwebtoken";

export const config = {
  storage: {
    publicFileBaseUrl: "http://localhost/files", // This is your NGINX public proxy
    bucket: "product-images", // Your MinIO bucket
    endpoint: "minio", // MinIO internal service name (e.g., Docker hostname)
    port: 9000, // MinIO port
    accessKey: "6Huzp2JeKLgiVDrWvnAr", // Your working MinIO access key
    secretKey: "KqFKULBkZvFJs7RiWucMTJUrp1oQG95D1DP3XDNz", // Your working secret key
    useSSL: false, // As confirmed
    isPublicRead: true // Public bucket enabled
  },
  jwt: {
    secret: process.env.JWT_SECRET || "super-secret-key",
    signOptions: {
      expiresIn: "1d",
      algorithm: "HS256"
    } satisfies SignOptions,
    verifyOptions: {
      algorithms: ["HS256"]
    } satisfies VerifyOptions
  }
};
