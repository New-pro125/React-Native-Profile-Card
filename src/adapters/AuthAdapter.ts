import type { Session } from "../types";

export interface AuthAdapter {
  getSession(): Promise<Session | null>;
  login(credentials: unknown): Promise<Session>;
  logout(): Promise<void>;
  refresh(): Promise<Session>;
}
