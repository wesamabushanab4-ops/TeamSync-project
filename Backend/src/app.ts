import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { config } from "./config.js";
import { groupsRouter } from "./controllers/groups-controller.js";
import { meetingsRouter } from "./controllers/meetings-controller.js";
import { statsRouter } from "./controllers/stats-controller.js";
import { errorHandler, routeNotFound } from "./middleware/error-handler.js";

// The Express app, without a database connection or listener, so tests can import it.
export const app = express();

const clientOrigins = [config.clientOrigin];
const clientOriginUrl = new URL(config.clientOrigin);
if (clientOriginUrl.hostname === "localhost" || clientOriginUrl.hostname === "127.0.0.1") {
    clientOriginUrl.hostname = clientOriginUrl.hostname === "localhost" ? "127.0.0.1" : "localhost";
    clientOrigins.push(clientOriginUrl.origin);
}

app.use(helmet());
app.use(cors({ origin: clientOrigins }));
app.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: "draft-8", legacyHeaders: false }));
app.use(express.json({ limit: "10kb" }));

app.use("/api/groups", groupsRouter);
app.use("/api/meetings", meetingsRouter);
app.use("/api/stats", statsRouter);

app.use(routeNotFound);
app.use(errorHandler);
