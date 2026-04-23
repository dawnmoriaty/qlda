// import type { AppRouter } from "../../../api/src/interfaces/trpc/routers/AppRouter";
import type { AppRouter } from "@api/interfaces/trpc/routers/AppRouter";

import { createTRPCContext } from "@trpc/tanstack-react-query";

export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext<AppRouter>();

export type { AppRouter };
