import { createContext } from "react";
import type { AuthState } from "../core/authState";

export type AuthContextValue = AuthState & {
  login: (credentials: unknown) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
