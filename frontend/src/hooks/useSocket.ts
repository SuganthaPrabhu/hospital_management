import { useEffect, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";
import { getSocketUrl } from "../api/client";

export function useSocket(token: string | null) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      setConnected(false);
      return;
    }

    const url = getSocketUrl();
    const s = io(url, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    s.on("connect", () => setConnected(true));
    s.on("disconnect", () => setConnected(false));
    setSocket(s);

    return () => {
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [token]);

  const joinDoctorRoom = useCallback(
    (doctorId: string) => {
      socket?.emit("join_doctor_room", doctorId);
    },
    [socket]
  );

  const joinHospitalRoom = useCallback(
    (hospitalId: string) => {
      socket?.emit("join_hospital_room", hospitalId);
    },
    [socket]
  );

  return {
    socket,
    connected,
    joinDoctorRoom,
    joinHospitalRoom,
  };
}
