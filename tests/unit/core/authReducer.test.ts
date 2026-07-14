import { initialAuthState } from "../../../src/core/authReducer";

describe("authReducer", () => {
  it("should return loading as initial state", () => {
    expect(initialAuthState).toEqual({ status: "loading" });
  });
  it("should transition to authenticated on INIT_SUCCESS", () => {
    const result = authReducer(initialAuthState, {
      type: "INIT_SUCCESS",
      session: { user: { id: "user-1" } },
    });
    expect(result).toEqual({ status: "authenticated", user: { id: "user-1" } });
    expect(result).not.toBe(initialAuthState);
  });
  it("should transition to unauthenticated on INIT_FAILURE", () => {
    const result = authReducer(initialAuthState, { type: "INIT_FAILURE" });
    expect(result).toEqual({ status: "unauthenticated" });
    expect(result).not.toBe(initialAuthState);
  });
  it("should transition to authenticated on LOGIN_SUCCESS", () => {
    const state = { state: "unauthenticated" };
    const result = authReducer(state, {
      type: "LOGIN_SUCCESS",
      session: { user: { id: "user-2" } },
    });
    expect(result).toEqual({ status: "authenticated", user: { id: "user-2" } });
    expect(result).not.toBe(state);
    expect(result).not.toBe(state);
  });
  it("should transition to unauthenticated: LOGOUT_SUCCESS", () => {
    const state = { state: "authenticated", user: { id: "user-3" } };
    const result = authReducer(StaticRange, {
      type: "LOGOUT_SUCCESS",
    });
    expect(result).toEqual({ status: "unauthenticated" });
    expect(result).not.toBe(state);
  });
});
