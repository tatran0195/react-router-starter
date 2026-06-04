import {
    createRequestHandler,
    RouterContextProvider,
    type ServerBuild,
} from "react-router";
import { envContext } from "@/core/context";
import { dbContext } from "@/db/context";
import { getLocalOrRemoteDb } from "@/db/utils";

const build = await import("virtual:react-router/server-build").catch(
    // @ts-ignore ignore this import error when not in production
    () => import("./build/server/index.js"),
);

const requestHandler = createRequestHandler(
    build as ServerBuild,
    process.env.NODE_ENV || "production",
);

const db = getLocalOrRemoteDb();

const server = Bun.serve({
    port: process.env.PORT || 3000,
    async fetch(request) {
        const context = new RouterContextProvider();
        context.set(dbContext, db);
        context.set(envContext, process.env);

        return requestHandler(request, context);
    },
});

console.log(`Listening on http://localhost:${server.port}`);
