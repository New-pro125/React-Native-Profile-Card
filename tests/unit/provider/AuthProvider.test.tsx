import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { useAuth } from "../../../src/hooks/useAuth";
import { AuthProvider } from "../../../src/provider/AuthProvider";
import { createMockAuthAdapter } from "../../../src/test-utils/mockAuthAdapter";
function StatusProbe() {
  const auth = useAuth();
  return <div data-testid="status">{auth.status}</div>;
}

function ActionProbe({ onError }: { onError?: (error: unknown) => void }) {
  const auth = useAuth();
  const handleLoginClick = () =>
    auth.login({}).catch((error: unknown) => onError?.(error));
  const handleLogoutClick = () =>
    auth.logout().catch((error: unknown) => onError?.(error));
  return (
    <div>
      <div data-testid="status">{auth.status}</div>
      <button onClick={() => handleLoginClick()}>Login</button>
      <button onClick={() => handleLogoutClick()}>Logout</button>
    </div>
  );
}
describe("AuthProvider initialization", () => {
  it("should start in loading state before getSession resolves", () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn(() => new Promise(() => {})),
    });
    render(
      <AuthProvider adapter={adapter}>
        <StatusProbe />
      </AuthProvider>,
    );
    expect(screen.getByTestId("status")).toHaveTextContent("loading");
  });
  it("should transition to authenticated when getSession resolves with a session", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue({ user: { id: "user-1" } }),
    });
    render(
      <AuthProvider adapter={adapter}>
        <StatusProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
  });
  it("should transition to unauthenticated when getSession resolves with null", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue(null),
    });
    render(
      <AuthProvider adapter={adapter}>
        <StatusProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
  });
  it("should fail closed to unauthenticated when getSession rejects", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockRejectedValue(new Error("network error")),
    });
    render(
      <AuthProvider adapter={adapter}>
        <StatusProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
  });
  it("should not update the state after unmount while getSession is pending", async () => {
    let resolveSession: (
      value: { user: { id: string } } | null,
    ) => void = () => {};
    const adapter = createMockAuthAdapter({
      getSession: jest.fn(
        () =>
          new Promise((resolve) => {
            resolveSession = resolve;
          }),
      ),
    });
    const { unmount } = render(
      <AuthProvider adapter={adapter}>
        <StatusProbe />
      </AuthProvider>,
    );
    unmount();
    await act(async () => {
      resolveSession({ user: { id: "user-1" } });
      await Promise.resolve();
    });
  });
  it("should call getSession exactly once under React StrictMode double-invocation", async () => {
    const getSession = jest.fn().mockResolvedValue(null);
    const adapter = createMockAuthAdapter({ getSession });
    render(
      <StrictMode>
        <AuthProvider adapter={adapter}>
          <StatusProbe />
        </AuthProvider>
      </StrictMode>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
    expect(getSession).toHaveBeenCalledTimes(1);
  });
});

describe("AuthProvider login/logout", () => {
  it("should transition to authenticated on sucessful login", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue(null),
      login: jest.fn().mockResolvedValue({ user: { id: "user-1" } }),
    });
    render(
      <AuthProvider adapter={adapter}>
        <ActionProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
    await act(async () => {
      screen.getByText("Login").click();
    });
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
  });
  it("should propagate login errors without changing state", async () => {
    const onError = jest.fn();
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue(null),
      login: jest.fn().mockRejectedValue(new Error("invalid credentials")),
    });
    render(
      <AuthProvider adapter={adapter}>
        <ActionProbe onError={onError} />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
    await act(async () => {
      screen.getByText("Login").click();
    });
    await waitFor(() => {
      expect(onError).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
  });
  it("should deduplicate concurrent login calls while one is in-flight", async () => {
    const login = jest.fn().mockResolvedValue({ user: { id: "user-1" } });
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue(null),
      login,
    });
    render(
      <AuthProvider adapter={adapter}>
        <ActionProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
    await act(async () => {
      screen.getByText("Login").click();
      screen.getByText("Login").click();
    });
    expect(login).toHaveBeenCalledTimes(1);
  });
  it("should transition to unauthenticated on successful logout", async () => {
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue({ user: { id: "user-1" } }),
      logout: jest.fn().mockResolvedValue(undefined),
    });
    render(
      <AuthProvider adapter={adapter}>
        <ActionProbe />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
    await act(async () => {
      screen.getByText("Logout").click();
    });
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
  });
  it("should propagate logout errors without changing state", async () => {
    const onError = jest.fn();
    const adapter = createMockAuthAdapter({
      getSession: jest.fn().mockResolvedValue({ user: { id: "user-1" } }),
      logout: jest.fn().mockRejectedValue(new Error("server Error")),
    });
    render(
      <AuthProvider adapter={adapter}>
        <ActionProbe onError={onError} />
      </AuthProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
    await act(async () => {
      screen.getByText("Logout").click();
    });
    await waitFor(() => {
      expect(onError).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
  });
});
