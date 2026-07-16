import type {
  AuthActionTypeEnum,
  AuthStateEnum,
  Session,
  User,
} from "../types";

export type AuthState =
  | { status: AuthStateEnum.LOADING | AuthStateEnum.UNAUTHENTICATED }
  | { status: AuthStateEnum.AUTHENTICATED; user: User };
export type AuthAction =
  | {
      type: AuthActionTypeEnum.INIT_FAILURE | AuthActionTypeEnum.LOGOUT_SUCCESS;
    }
  | {
      type: AuthActionTypeEnum.INIT_SUCCESS | AuthActionTypeEnum.LOGIN_SUCCESS;
      session: Session;
    };
