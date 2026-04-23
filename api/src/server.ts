import Fastify from "fastify";
import fastifyCors from "@fastify/cors";
import fastifyHelmet from "@fastify/helmet";
import fastifyFormbody from "@fastify/formbody";
import { responseSuccess } from "@api/utils/responseSuccess";

export default async function buildServer() {
  const fastify = Fastify({
    logger: {
      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname"
        }
      }
    },
    trustProxy: true
  });

  await Promise.all([
    fastify.register(fastifyFormbody),
    fastify.register(fastifyHelmet),
    fastify.register(fastifyCors, {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"]
    })
  ]);

  fastify.get("/api/health", async (request, reply) => {
    return responseSuccess(reply, {
      message: "Everything is alright"
    });
  });

  return fastify;
}
