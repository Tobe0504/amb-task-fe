import { api } from "./api";
import type { SessionData } from "./types";

export const fetchSession = async () => {
  return api.get<SessionData>("/api/auth/me");
};
