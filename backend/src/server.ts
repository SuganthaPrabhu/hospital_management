import http from "http";
import app from "./app";
import { initSocket } from "./socket";
import { loadEnv } from "./config/env";

const env = loadEnv();

const PORT = env.PORT || 4000;

const server = http.createServer(app);

// Initialize Socket.io on top of HTTP server
initSocket(server, env);

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API server listening on port ${PORT}`);
});

