import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { useAuth } from "../../../src/hooks/useAuth";
import { AuthProvider } from "../../../src/provider/AuthProvider";
import { createMockAuthAdapter } from "../../../src/test-utils/mockAuthAdapter";
function Probe() {
  const auth = useAuth();
  return <div data-testid="status">{auth.status}</div>;
}
describe("useAuth", () => {
  it("should throw a descriptive error when outside AuthProvider", () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation();
    expect(() => renderHook(() => useAuth())).toThrow(
      /useAuth must be used within an AuthProvider/,
    );
    consoleError.mockRestore();
  });
  it("should return the current auth state to consumers", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue({ user: { id: "user-1" } }),
    });
    render(
      <AuthProvider adapter={adapter}>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() =>
      { expect(screen.getByTestId("status")).toHaveTextContent("authenticated"); },
    );
  });
  it("should keep login and logout references stable across re-renders", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue(null),
    });
    const seenLogins = new Set<unknown>();
    const seenLogouts = new Set<unknown>();
    function Probe() {
      const auth = useAuth();
      seenLogins.add(auth.login);
      seenLogouts.add(auth.logout);
      return <div data-testid="status">{auth.status}</div>;
    }
    render(
      <AuthProvider adapter={adapter}>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() =>
      { expect(screen.getByTestId("status")).toHaveTextContent("authenticated"); },
    );
    expect(seenLogins.size).toBe(1);
    expect(seenLogouts.size).toBe(1);
  });
});
