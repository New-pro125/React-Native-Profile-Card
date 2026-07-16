/// Subject to change
export interface User {
  id: string;
}

export interface Session {
  user: User;
}

export enum AuthStateEnum {
  LOADING = "loading",
  AUTHENTICATED = "authenticated",
  UNAUTHENTICATED = "unauthenticated",
}

export enum AuthActionTypeEnum {
  INIT_SUCCESS = "INIT_SUCCESS",
  INIT_FAILURE = "INIT_FAILURE",
  LOGIN_SUCCESS = "LOGIN_SUCCESS",
  LOGOUT_SUCCESS = "LOGOUT_SUCCESS",
}
