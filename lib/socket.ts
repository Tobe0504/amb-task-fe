import { io, type Socket } from "socket.io-client";

let socketInstance: Socket | null = null;

export const getSocket = () => {
  if (socketInstance) {
    return socketInstance;
  }

  const fallbackUrl =
    typeof window !== "undefined"
      ? `${window.location.protocol}//${window.location.hostname}:5050`
      : "http://localhost:5050";

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || fallbackUrl;

  socketInstance = io(socketUrl, {
    withCredentials: true,
    transports: ["websocket", "polling"],
  });

  return socketInstance;
};

export const closeSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
