import type {
  JSX,
  ReactNode} from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { AuthAdapter } from "../adapters/AuthAdapter";
import { authReducer, initialAuthState } from "../core/authReducer";
import { AuthActionTypeEnum } from "../types";
import type { AuthContextValue } from "./AuthContext";
import { AuthContext } from "./AuthContext";

export interface AuthProviderProps {
  adapter: AuthAdapter;
  children: ReactNode;
}
export function AuthProvider({
  adapter,
  children,
}: AuthProviderProps): JSX.Element {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const isMountedRef = useRef(true);
  const hasInitializedRef = useRef(false);
  const loginInFlightRef = useRef<Promise<void> | null>(null);
  const logoutInFlightRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      adapter
        .getSession()
        .then((session) => {
          if (!isMountedRef.current) return;
          if (session) {
            dispatch({ type: AuthActionTypeEnum.INIT_SUCCESS, session });
          } else {
            dispatch({ type: AuthActionTypeEnum.INIT_FAILURE });
          }
        })
        .catch(() => {
          if (!isMountedRef.current) return;
          dispatch({ type: AuthActionTypeEnum.INIT_FAILURE });
        });
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [adapter]);

  const login = useCallback(
    (credentials: unknown): Promise<void> => {
      if (loginInFlightRef.current) {
        return loginInFlightRef.current;
      }
      const promise = adapter
        .login(credentials)
        .then((session) => {
          dispatch({ type: AuthActionTypeEnum.LOGIN_SUCCESS, session });
        })
        .finally(() => (loginInFlightRef.current = null));
      loginInFlightRef.current = promise;
      return promise;
    },
    [adapter],
  );
  const logout = useCallback((): Promise<void> => {
    if (logoutInFlightRef.current) {
      return logoutInFlightRef.current;
    }
    const promise = adapter
      .logout()
      .then(() => {
        dispatch({ type: AuthActionTypeEnum.LOGOUT_SUCCESS });
      })
      .finally(() => {
        logoutInFlightRef.current = null;
      });
    logoutInFlightRef.current = promise;
    return promise;
  }, [adapter]);
  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, logout }),
    [state, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
