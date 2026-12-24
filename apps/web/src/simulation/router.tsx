import { lazy, Suspense, useEffect, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import {
  Building2,
  ChartColumn,
  Check,
  ChevronRight,
  ClipboardList,
  Ellipsis,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  RotateCcw,
  Settings,
  Shield,
  Sun,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  ACCESS_CHANGED,
  type Action,
  type Workspace,
} from "@reachout/contracts";
import { api, RequestError, setActiveSessionToken } from "../shared/api/client";
import { useOnlineStatus } from "../shared/lib/use-ui-hooks";
import { BrandMark, Loading } from "../shared/ui/BrandMark";
import { Button } from "../shared/ui/Button";
import { Avatar, Badge } from "../shared/ui/Display";
import { Notice, Panel, Stack } from "../shared/ui/Layout";
import { Dashboard } from "../features/dashboard/DashboardPage";

import { Account, Session } from "@reachout/contracts";
import { request } from "../shared/api/client";
import { useEmployees } from "../features/employees/useEmployees";
import { employeePath, employeeName } from "../features/employees/employee";
import EmployeePage from "../features/employees/EmployeePage";
import Directory from "../features/employees/Directory";
import HirePage from "../features/employees/HirePage";
import Project from "../features/project/ProjectPage";

// Only the Playwright simulation entry mounts the fictional account picker.
const demo = {
  accounts: async () => Account.array().parse(await request("demo/accounts")),
  login: async (accountId: string) =>
    Session.parse(await request("demo/session", undefined, { accountId })),
  resume: async (tabId: string) => {
    const response = await fetch("/v1/demo/session", {
      headers: { "x-demo-tab": tabId },
    });
    if (!response.ok) throw new RequestError(response.status, ACCESS_CHANGED);
    return Session.parse(await response.json());
  },
  logout: (token: string) =>
    request("demo/session", token, undefined, "DELETE"),
};

import { StopProvider } from "../features/stops/StopControls";

const Invitation = lazy(() =>
  import("../features/team/TeamPage").then((m) => ({ default: m.Invitation })),
);

const Contacts = lazy(() =>
  import("../features/leads/LeadsPage").then((m) => ({ default: m.Contacts })),
);
const Customer = lazy(() =>
  import("../features/leads/CustomerPage").then((m) => ({
    default: m.Customer,
  })),
);
const Work = lazy(() =>
  import("../features/tasks/TasksPage").then((m) => ({ default: m.Work })),
);
const Booking = lazy(() =>
  import("../features/calls/BookingPage").then((m) => ({ default: m.Booking })),
);
const Team = lazy(() =>
  import("../features/team/TeamPage").then((m) => ({ default: m.Team })),
);
const Preview = lazy(() =>
  import("../features/pages/PreviewPage").then((m) => ({ default: m.Preview })),
);
const Admin = lazy(() =>
  import("../features/pages/AdminPage").then((m) => ({ default: m.Admin })),
);

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: true } },
});

const BUSINESS_MENU: [string, string, LucideIcon][] = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["leads", "Leads", Users],
  ["campaigns", "Campaigns", Megaphone],
  ["tasks", "Today’s work", ClipboardList],
  ["calls", "Calls", Phone],
  ["reports", "Reports", ChartColumn],
  ["settings", "Settings", Settings],
];

const PLATFORM_MENU: [string, string, LucideIcon][] = [
  ["dashboard", "Overview", LayoutDashboard],
  ["businesses", "Businesses", Building2],
  ["subscriptions", "Subscriptions", ClipboardList],
  ["payments", "Payments", Wallet],
];

function Login({ onLogin }: { onLogin: (id: string) => void }) {
  const accounts = useQuery({ queryKey: ["accounts"], queryFn: demo.accounts });
  return (
    <main className="ui-signin">
      <BrandMark />
      <h1>Choose a workspace</h1>
      <p>
        Local simulation with fictional accounts. No calls or payments will be
        made.
      </p>
      {accounts.isLoading && <Loading>Loading accounts…</Loading>}
      {accounts.error && (
        <Notice tone="danger" role="alert">
          {accounts.error.message}
        </Notice>
      )}
      {accounts.data?.map((a) => (
        <Button
          key={a.id}
          className="ui-account-btn"
          onClick={() => onLogin(a.id)}
        >
          <span>
            <strong>{a.name}</strong>
            <small>
              {a.business ?? "reachOut"} ·{" "}
              {a.invited ? "Review invitation" : a.role}
            </small>
          </span>
          <ChevronRight size={18} />
        </Button>
      ))}
    </main>
  );
}

function Welcome({
  login,
  error,
}: {
  login: (id: string) => void;
  error: Error | null;
}) {
  useEffect(() => {
    login("meera");
  }, [login]);

  return (
    <main className="ui-signin">
      {error ? (
        <Notice tone="danger" role="alert">
          {error.message}
        </Notice>
      ) : (
        <Loading>Opening the local simulation…</Loading>
      )}
      {error && (
        <Link className="ui-link" to="/sign-in">
          Choose account
        </Link>
      )}
    </main>
  );
}

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme === "dark"
      ? "dark"
      : "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return {
    theme,
    toggle: () => setTheme((prev) => (prev === "dark" ? "light" : "dark")),
  };
}

function Shell({
  data,
  token,
  logout,
}: {
  data: Workspace;
  token: string;
  logout: () => void;
}) {
  const [more, setMore] = useState(false);
  const [scenario, setScenario] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const online = useOnlineStatus();
  const { theme, toggle: toggleTheme } = useTheme();
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const navigate = useNavigate();

  const { role, name } = data.account;
  const admin = role === "platform";
  const manage = role === "manager" || role === "owner";
  const base = admin ? "/admin/" : "/app/";

  const employees = useEmployees(manage ? token : null, token);
  const [shortcuts, setShortcuts] = useState(true);
  const extraNav = manage && (
    <>
      <div className="ui-employees" role="group" aria-label="AI employees">
        <div className="ui-employees-list">
          <NavLink to="/app/employees" end onClick={() => setMore(false)}>
            All employees
          </NavLink>
          <button
            title="Employee shortcuts"
            aria-label="Employee shortcuts"
            aria-expanded={shortcuts}
            onClick={() => setShortcuts(!shortcuts)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <NavLink
          className="ui-employees-hire"
          to="/app/employees/new"
          onClick={() => {
            setMore(false);
            setShortcuts(true);
          }}
        >
          Hire an employee
        </NavLink>
        {shortcuts && (
          <div className="ui-employees-shortcuts">
            {employees.employees
              .filter((e) => !e.archived)
              .map((e) => (
                <NavLink
                  className="ui-employees-example"
                  key={e.id}
                  to={employeePath(e.id)}
                  onClick={() => {
                    setMore(false);
                    setShortcuts(false);
                  }}
                >
                  <b>{employeeName(e)}</b>
                </NavLink>
              ))}
          </div>
        )}
      </div>
      <NavLink
        className="ui-nav-link"
        to="/app/progress"
        onClick={() => setMore(false)}
      >
        Progress
      </NavLink>
      {role === "owner" && (
        <NavLink
          className="ui-nav-link"
          to="/app/assignments"
          onClick={() => setMore(false)}
        >
          Team assignments
        </NavLink>
      )}
    </>
  );
  const menu = admin
    ? PLATFORM_MENU
    : BUSINESS_MENU.filter(
        ([key]) =>
          manage ||
          (role === "reviewer"
            ? ["dashboard", "calls"].includes(key)
            : ["dashboard", "leads", "tasks", "calls"].includes(key)),
      );

  const change = useMutation({
    mutationFn: (cmd: Action) => api.change(token, cmd),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workspace", token] });
    },
    onSuccess: (_, cmd) => {
      if (cmd.type === "restart") {
        setScenario(false);
        navigate("/app/dashboard");
      }
    },
  });

  const [stopBusy, hold] = useState(false);
  const workProps = {
    data,
    run: change.mutate,
    busy: change.isPending || stopBusy,
  };

  const renderNav = (entries: typeof menu) =>
    entries.map(([key, label, Icon]) => (
      <NavLink
        key={key}
        to={base + key}
        className="ui-nav-link"
        onClick={() => setMore(false)}
        aria-label={label}
        title={collapsed ? label : undefined}
      >
        <Icon size={19} />
        <span>{label}</span>
      </NavLink>
    ));

  const home = <Navigate to={`${base}dashboard`} replace />;

  const accountButton = (
    <button
      type="button"
      className="ui-user-btn"
      onClick={logout}
      aria-label="Switch demo account"
      title="Switch demo account"
    >
      <Avatar name={name} />
      <span className="ui-user-meta">
        <strong>{name}</strong>
        <small>{role}</small>
      </span>
      <LogOut size={17} />
    </button>
  );

  return (
    <div className="ui-layout" data-collapsed={collapsed || undefined}>
      <aside id="sidebar" className="ui-sidebar">
        <div className="ui-sidebar-header">
          <BrandMark compact={collapsed} />
        </div>
        <span className="ui-rail-label">
          {admin ? "Platform admin" : "Workspace"}
        </span>
        <nav>
          {renderNav(menu)}
          {extraNav}
        </nav>
        <div className="ui-rail-bottom">{accountButton}</div>
      </aside>

      <section className="ui-surface">
        <header className="ui-topbar">
          <div className="ui-topbar-group">
            <Button
              variant="ghost"
              className="ui-sidebar-toggle"
              aria-label={toggleLabel}
              title={toggleLabel}
              aria-controls="sidebar"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <PanelLeftClose size={19} />
              )}
            </Button>
            <BrandMark compact className="ui-topbar-brand" />
            <b>{data.company?.name ?? "Platform admin"}</b>
            {data.company?.city && (
              <small className="ui-topbar-city">{data.company.city}</small>
            )}
          </div>
          <div className="ui-topbar-group">
            <Badge tone="warning">
              <FlaskConical size={15} /> Simulation
            </Badge>
            <Button
              variant="ghost"
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              title={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </Button>
            {manage && (
              <Button
                variant="ghost"
                aria-label="Scenario"
                aria-expanded={scenario}
                onClick={() => setScenario(!scenario)}
              >
                <RotateCcw size={16} />
                <span>Scenario</span>
              </Button>
            )}
          </div>
        </header>

        <main className="ui-main">
          <StopProvider
            token={token}
            data={data}
            reset={change.reset}
            hold={hold}
          >
            {!online && (
              <Notice tone="warning" role="status">
                You appear to be offline. Changes cannot be saved until your
                connection returns.
              </Notice>
            )}
            {scenario && (
              <Panel>
                <Stack gap="sm">
                  <h2>Restart this business simulation</h2>
                  <p>
                    This resets fictional work at {data.company?.name}. Team
                    access and invitations and sales stops stay unchanged.
                  </p>
                  <div className="ui-actions">
                    <Button
                      disabled={workProps.busy}
                      onClick={() =>
                        workProps.run({
                          type: "restart",
                          version: data.version,
                          scenario: "demo",
                        })
                      }
                    >
                      Demo only
                    </Button>
                    {data.company?.id === "sahaja" && (
                      <Button
                        disabled={workProps.busy}
                        onClick={() =>
                          workProps.run({
                            type: "restart",
                            version: data.version,
                            scenario: "both",
                          })
                        }
                      >
                        Demo + fees
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => setScenario(false)}>
                      Close
                    </Button>
                  </div>
                </Stack>
              </Panel>
            )}

            {(change.error || change.data) && (
              <Notice tone={change.error ? "danger" : "success"} role="status">
                <span>
                  {change.error ? <Shield size={16} /> : <Check size={16} />}{" "}
                  {change.error?.message ?? change.data?.message}
                </span>
                <Button
                  variant="ghost"
                  aria-label="Dismiss"
                  onClick={() => change.reset()}
                >
                  <X size={16} />
                </Button>
              </Notice>
            )}

            <Suspense fallback={<Loading>Loading view…</Loading>}>
              <Routes>
                {manage && (
                  <>
                    <Route
                      path="/app/progress"
                      element={<Project view="progress" />}
                    />
                    {role === "owner" && (
                      <Route
                        path="/app/assignments"
                        element={<Project view="assignments" />}
                      />
                    )}
                    <Route
                      path="/app/employees"
                      element={<Directory employees={employees.employees} />}
                    />
                    <Route
                      path="/app/employees/new"
                      element={<HirePage onCreate={employees.add} />}
                    />
                    <Route
                      path="/app/employees/:employeeId/:section?"
                      element={
                        employees.loading ? (
                          <Loading>Loading employees…</Loading>
                        ) : (
                          <EmployeePage
                            employees={employees.employees}
                            update={employees.update}
                            saving={employees.dirty}
                            failed={!!employees.saveError}
                          />
                        )
                      }
                    />
                  </>
                )}
                <Route
                  path="/app/settings/team"
                  element={
                    role === "owner" ? (
                      <Team token={token} />
                    ) : (
                      <Panel>
                        <Stack>
                          <h1>Only the business owner can manage this team.</h1>
                          <Link className="ui-link" to={`${base}dashboard`}>
                            Back to workspace
                          </Link>
                        </Stack>
                      </Panel>
                    )
                  }
                />
                {admin ? (
                  <Route
                    path="/admin/:page/:id?"
                    element={<Admin data={data} />}
                  />
                ) : (
                  <>
                    <Route
                      path="/app/dashboard"
                      element={
                        role === "reviewer" ? (
                          <Preview data={data} page="calls" />
                        ) : (
                          <Dashboard {...workProps} />
                        )
                      }
                    />
                    {role !== "reviewer" && (
                      <>
                        <Route
                          path="/app/leads"
                          element={<Contacts data={data} token={token} />}
                        />
                        <Route
                          path="/app/leads/:id"
                          element={<Customer {...workProps} token={token} />}
                        />
                        <Route
                          path="/app/tasks"
                          element={<Work {...workProps} />}
                        />
                        <Route
                          path="/app/calls/:id"
                          element={<Booking {...workProps} />}
                        />
                      </>
                    )}
                    {menu
                      .filter(([key]) =>
                        ["campaigns", "calls", "reports", "settings"].includes(
                          key,
                        ),
                      )
                      .map(([page]) => (
                        <Route
                          key={page}
                          path={base + page}
                          element={<Preview data={data} page={page} />}
                        />
                      ))}
                    {role === "owner" && (
                      <Route
                        path="/app/settings/billing"
                        element={<Preview data={data} page="billing" />}
                      />
                    )}
                  </>
                )}
                <Route path="*" element={home} />
              </Routes>
            </Suspense>
          </StopProvider>
        </main>
      </section>

      {more && (
        <div className="ui-more-drawer">
          <nav>
            {renderNav(
              menu.filter(
                ([key]) => !["dashboard", "leads", "tasks"].includes(key),
              ),
            )}
            {extraNav}
          </nav>
          {accountButton}
        </div>
      )}

      <nav className="ui-mobile-nav">
        {renderNav(
          menu.filter(([key]) => ["dashboard", "leads", "tasks"].includes(key)),
        )}
        <button
          type="button"
          onClick={() => setMore(!more)}
          aria-expanded={more}
        >
          <Ellipsis size={20} />
          More
        </button>
      </nav>
    </div>
  );
}

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [restoring, setRestoring] = useState(
    () => !!sessionStorage.getItem("demo-tab"),
  );
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const tabId = sessionStorage.getItem("demo-tab");
    if (!tabId) return;
    let active = true;
    void demo
      .resume(tabId)
      .then((s) => {
        if (!active) return;
        setActiveSessionToken(s.token);
        setSession(s);
      })
      .catch(() => {
        if (!active) return;
        sessionStorage.removeItem("demo-tab");
        sessionStorage.removeItem("lead-context");
        setNotice(ACCESS_CHANGED);
        navigate("/sign-in", { replace: true });
      })
      .finally(() => {
        if (active) setRestoring(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useMutation({
    mutationFn: demo.login,
    onSuccess: (nextSession) => {
      setNotice("");
      setActiveSessionToken(nextSession.token);
      if (nextSession.tabId)
        sessionStorage.setItem("demo-tab", nextSession.tabId);
      setSession(nextSession);
      navigate(
        nextSession.invitation
          ? "/invitation"
          : nextSession.account.role === "platform"
            ? "/admin/dashboard"
            : pathname.startsWith("/app/")
              ? pathname + window.location.search
              : "/app/dashboard",
        { replace: true },
      );
    },
  });

  const logout = (message = "") => {
    if (session) void demo.logout(session.token).catch(() => {});
    setActiveSessionToken(null);
    sessionStorage.removeItem("demo-tab");
    sessionStorage.removeItem("lead-context");
    setSession(null);
    setNotice(message);
    login.reset();
    queryClient.clear();
    navigate("/sign-in", { replace: true });
  };

  useEffect(() => {
    if (!session) return;
    const onRevoked = (event: Event) => {
      if ((event as CustomEvent).detail === session.token) {
        logout(ACCESS_CHANGED);
      }
    };
    const onExpired = (event: Event) => {
      if ((event as CustomEvent).detail === session.token) {
        logout("Your session has expired. Sign in again.");
      }
    };
    const validate = () => {
      if (!session.invitation && !document.hidden) {
        void api.access(session.token).catch(() => {});
      }
    };
    const timer = setInterval(validate, 5000);
    document.addEventListener("visibilitychange", validate);
    window.addEventListener("focus", validate);
    window.addEventListener("access-changed", onRevoked);
    window.addEventListener("session-expired", onExpired);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", validate);
      window.removeEventListener("focus", validate);
      window.removeEventListener("access-changed", onRevoked);
      window.removeEventListener("session-expired", onExpired);
    };
  }, [session]);

  const leads =
    session &&
    ["manager", "owner", "representative"].includes(session.account.role)
      ? /^\/app\/leads(?:\/([^/]+))?\/?$/i.exec(pathname)
      : null;
  const detail = leads?.[1];
  useEffect(() => {
    if (!leads || !session) return;
    const refresh = () => {
      void queryClient.invalidateQueries({
        queryKey: ["workspace", session.token, "leads"],
      });
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [session, pathname]);
  const query = useQuery({
    queryKey: leads
      ? ["workspace", session?.token, "leads", "context", detail]
      : ["workspace", session?.token],
    queryFn: ({ signal }) =>
      leads
        ? api.directory(session!.token, detail, 0, signal)
        : api.read(session!.token),
    gcTime: leads ? 0 : undefined,
    enabled: Boolean(session) && !session?.invitation,
    refetchInterval: session?.account.role === "representative" ? 5000 : false,
  });

  if (restoring) {
    return (
      <main className="ui-signin">
        <Loading>Checking access…</Loading>
      </main>
    );
  }
  if (!session) {
    if (notice === ACCESS_CHANGED) {
      return (
        <main className="ui-signin">
          <h1
            role="alert"
            tabIndex={-1}
            ref={(node) => {
              node?.focus();
            }}
          >
            {notice}
          </h1>
          <Button onClick={() => setNotice("")}>Choose account</Button>
        </main>
      );
    }
    if (pathname === "/") {
      return <Welcome login={login.mutate} error={login.error} />;
    }
    if (login.isPending) {
      return (
        <main className="ui-signin">
          <Loading>Opening workspace…</Loading>
        </main>
      );
    }
    return (
      <>
        {login.error && (
          <Notice tone="danger" role="alert">
            {login.error.message}
          </Notice>
        )}
        {notice && (
          <Notice tone="success" role="status">
            {notice}
          </Notice>
        )}
        <Login onLogin={login.mutate} />
      </>
    );
  }

  if (session.invitation) {
    return (
      <Suspense fallback={<Loading>Opening invitation…</Loading>}>
        <Invitation
          token={session.token}
          offer={session.invitation}
          exit={logout}
        />
      </Suspense>
    );
  }

  if (!query.data || query.error) {
    return (
      <main className="ui-signin">
        {leads &&
        query.error instanceof RequestError &&
        query.error.status === 404 ? (
          <h1>Record unavailable</h1>
        ) : query.error ? (
          <Notice tone="danger" role="alert">
            {query.error.message}
          </Notice>
        ) : (
          <Loading>Opening your workspace…</Loading>
        )}
        {leads && query.error && (
          <>
            <Link className="ui-link" to="/app/leads">
              Back to leads
            </Link>
            <Button onClick={() => void query.refetch()}>Retry</Button>
          </>
        )}
        <Button onClick={() => logout()}>Change account</Button>
      </main>
    );
  }

  return (
    <Shell
      key={session.token}
      data={query.data}
      token={session.token}
      logout={() => logout()}
    />
  );
}
