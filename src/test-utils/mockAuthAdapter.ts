import type { AuthAdapter } from "../adapters/AuthAdapter";
import type { Session } from "../types";

const defaultSession: Session = {
  user: {
    id: "user-1",
  },
};

export function createMockAuthAdapter(
  overrides: Partial<AuthAdapter> = {},
): AuthAdapter {
  return {
    getSession: jest.fn().mockResolvedValue(null),
    login: jest.fn().mockResolvedValue(defaultSession),
    logout: jest.fn().mockResolvedValue(undefined),
    refresh: jest.fn().mockResolvedValue(defaultSession),
    ...overrides,
  };
}
