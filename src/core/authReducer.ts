import { AuthActionTypeEnum, AuthStateEnum } from "../types";
import type { AuthAction, AuthState } from "./authState";

export const initialAuthState: AuthState = { status: AuthStateEnum.LOADING };
export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case AuthActionTypeEnum.INIT_SUCCESS:
      return { status: AuthStateEnum.AUTHENTICATED, user: action.session.user };
    case AuthActionTypeEnum.LOGIN_SUCCESS:
      return {
        status: AuthStateEnum.AUTHENTICATED,
        user: action.session.user,
      };
    case AuthActionTypeEnum.INIT_FAILURE:
      return { status: AuthStateEnum.UNAUTHENTICATED };
    case AuthActionTypeEnum.LOGOUT_SUCCESS:
      return { status: AuthStateEnum.UNAUTHENTICATED };
    default:
      throw new Error(`Unhandled auth action: ${JSON.stringify(action)}`);
  }
}
