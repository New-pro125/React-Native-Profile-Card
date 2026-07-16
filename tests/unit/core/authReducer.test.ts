import { authReducer, initialAuthState } from "../../../src/core/authReducer";
import type { AuthState } from "../../../src/core/authState";
import { AuthActionTypeEnum, AuthStateEnum } from "../../../src/types";

describe("authReducer", () => {
  it("should return loading as initial state", () => {
    expect(initialAuthState).toEqual({ status: AuthStateEnum.LOADING });
  });
  it("should transition to authenticated on INIT_SUCCESS", () => {
    const result = authReducer(initialAuthState, {
      type: AuthActionTypeEnum.INIT_SUCCESS,
      session: { user: { id: "user-1" } },
    });
    expect(result).toEqual({
      status: AuthStateEnum.AUTHENTICATED,
      user: { id: "user-1" },
    });
    expect(result).not.toBe(initialAuthState);
  });
  it("should transition to unauthenticated on INIT_FAILURE", () => {
    const result = authReducer(initialAuthState, {
      type: AuthActionTypeEnum.INIT_FAILURE,
    });
    expect(result).toEqual({ status: AuthStateEnum.UNAUTHENTICATED });
    expect(result).not.toBe(initialAuthState);
  });
  it("should transition to authenticated on LOGIN_SUCCESS", () => {
    const state: AuthState = {
      status: AuthStateEnum.UNAUTHENTICATED,
    };
    const action = {
      type: AuthActionTypeEnum.LOGIN_SUCCESS,
      session: { user: { id: "user-2" } },
    };
    const result = authReducer(state, action);
    expect(result).toEqual({
      status: AuthStateEnum.AUTHENTICATED,
      user: { id: "user-2" },
    });
    expect(result).not.toBe(state);
    expect(result).not.toBe(state);
  });
  it("should transition to unauthenticated: LOGOUT_SUCCESS", () => {
    const state: AuthState = {
      status: AuthStateEnum.AUTHENTICATED,
      user: { id: "user-3" },
    };
    const result = authReducer(state, {
      type: AuthActionTypeEnum.LOGOUT_SUCCESS,
    });
    expect(result).toEqual({ status: AuthStateEnum.UNAUTHENTICATED });
    expect(result).not.toBe(state);
  });
});
