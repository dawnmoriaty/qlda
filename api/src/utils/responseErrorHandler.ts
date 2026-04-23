import { FastifyReply, FastifyRequest } from "fastify";
import { AppError, ErrInternalServer, ErrInvalidRequest } from "@api/utils/errors";
import { ZodError } from "zod";

export const fastifyErrorHandler = (error: Error, request: FastifyRequest, reply: FastifyReply) => {
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    request.log.error(error);
  }

  if (error instanceof AppError) {
    return reply.status(error.getStatusCode()).send(error.toJSON(isProduction));
  }

  if (error instanceof ZodError) {
    const appErr = ErrInvalidRequest.wrap(error);

    error.issues.forEach((issue) => {
      appErr.withDetail(issue.path.join("."), issue.message);
    });

    return reply.status(appErr.getStatusCode()).send(appErr.toJSON(isProduction));
  }

  const appErr = ErrInternalServer.wrap(error);

  return reply.status(appErr.getStatusCode()).send(appErr.toJSON(isProduction));
};
