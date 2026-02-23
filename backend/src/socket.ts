import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { Env } from "./config/env";
import jwt from "jsonwebtoken";
import { AuthUser } from "./middleware/auth";

let io: SocketIOServer | null = null;

export function initSocket(server: HttpServer, env: Env) {
  io = new SocketIOServer(server, {
    cors: {
      origin: env.FRONTEND_ORIGIN || "*",
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token || typeof token !== "string") {
      return next(new Error("Authentication token missing"));
    }

    try {
      const user = jwt.verify(token, env.JWT_SECRET) as AuthUser;
      (socket as any).user = user;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join_doctor_room", (doctorId: string) => {
      socket.join(`doctor:${doctorId}`);
    });
    socket.on("join_hospital_room", (hospitalId: string) => {
      socket.join(`hospital:${hospitalId}`);
    });
  });
}

export function emitQueueUpdate(doctorId: string, payload: unknown) {
  io?.to(`doctor:${doctorId}`).emit("queue_update", payload);
}

export function emitCrowdUpdate(hospitalId: string, payload: unknown) {
  io?.to(`hospital:${hospitalId}`).emit("crowd_update", payload);
}

