import { fastifyErrorHandler } from "@api/utils/responseErrorHandler";

import buildServer from "@api/server";
import { fastifyTRPCPlugin, FastifyTRPCPluginOptions } from "@trpc/server/adapters/fastify";
import { createContext } from "@api/interfaces/trpc/trpc";
import { AppRouter, appRouter } from "@api/interfaces/trpc/routers/AppRouter";

const startServer = async (port: number = 5000) => {
  const fastify = await buildServer();

  fastify.setErrorHandler(fastifyErrorHandler);

  fastify.register(fastifyTRPCPlugin, {
    prefix: "/trpc/v1",
    trpcOptions: {
      router: appRouter,
      createContext,
      onError({ path, error }) {
        console.error(`Error in tRPC handler on path '${path}':`, error);
      }
    } satisfies FastifyTRPCPluginOptions<AppRouter>["trpcOptions"]
  });

  // fastify.addHook("onError", async (request, reply, error) => {
  //   fastify.log.error(error, `Error occurred on ${request.method} ${request.url}`);
  // });

  try {
    await fastify.listen({ port, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err, "Failed to start server");
    process.exit(1);
  }

  fastify.log.info(`Server running at http://localhost:${port}`);

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.on(signal, async () => {
      fastify.log.info(`Received ${signal}, shutting down gracefully...`);
      await fastify.close();
      process.exit(0);
    });
  }
};

startServer(5000);
