import { FastifyReply } from "fastify";

export const responseSuccess = (reply: FastifyReply, data: unknown, statusCode: number = 200) => {
  return reply.status(statusCode).send({
    ok: true,
    data
  });
};
