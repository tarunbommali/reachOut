import { SampleDocument } from "../features/pages/SampleDocument";
import Project from "../features/project/ProjectPage";
import { Enquiries } from "../features/leads/Enquiries";
import { Team } from "../features/team/TeamPage";
import { useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import {
  Bot,
  Building2,
  ChartColumn,
  ClipboardList,
  Ellipsis,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Settings,
  Sun,
  UserCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { AuthUser, Permission } from "@reachout/contracts";
import { ACCESS_CHANGED } from "@reachout/contracts";
import {
  api,
  getActiveSessionToken,
  RequestError,
  readCsrfFromCookie,
  setCsrfToken,
} from "../shared/api/client";
import { useOnlineStatus } from "../shared/lib/use-ui-hooks";
import { BrandMark, Loading } from "../shared/ui/BrandMark";
import { Button, ButtonLink } from "../shared/ui/Button";
import { Avatar, DescriptionList } from "../shared/ui/Display";
import { Notice, PageHeader, Panel, Stack } from "../shared/ui/Layout";
import { LandingPage } from "../features/landing/LandingPage";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { useEmployees } from "../features/employees/useEmployees";
import { SessionProvider } from "./session-context";
import { AssignedWork, CustomerTask } from "../features/tasks/AssignedWork";

const StaffTeamPage = lazy(() =>
  import("../features/team/StaffTeamPage").then((m) => ({
    default: m.StaffTeamPage,
  })),
);
const EmployeeDirectory = lazy(() => import("../features/employees/Directory"));
const EmployeeHirePage = lazy(() => import("../features/employees/HirePage"));
const EmployeeDetailPage = lazy(
  () => import("../features/employees/EmployeePage"),
);

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: true } },
});

type MenuItem = {
  path: string;
  label: string;
  icon: LucideIcon;
  section: "WORKSPACE" | "CALLING" | "ACCOUNT" | "PLATFORM";
  anyPermission: Permission[];
};

const BUSINESS_MENU: MenuItem[] = [
  {
    path: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    section: "WORKSPACE",
    anyPermission: ["dashboard:view"],
  },
  {
    path: "tasks",
    label: "Today’s work",
    icon: ClipboardList,
    section: "WORKSPACE",
    anyPermission: ["tasks:read"],
  },
  {
    path: "leads",
    label: "Leads",
    icon: UserCheck,
    section: "WORKSPACE",
    anyPermission: ["leads:read_all", "leads:read_assigned"],
  },
  {
    path: "employees",
    label: "AI employees",
    icon: Bot,
    section: "WORKSPACE",
    anyPermission: ["employees:read"],
  },
  {
    path: "campaigns",
    label: "Campaigns",
    icon: Megaphone,
    section: "CALLING",
    anyPermission: ["campaigns:read"],
  },
  {
    path: "calls",
    label: "Calls",
    icon: Phone,
    section: "CALLING",
    anyPermission: ["calls:read"],
  },
  {
    path: "reports",
    label: "Reports",
    icon: ChartColumn,
    section: "CALLING",
    anyPermission: ["reports:read"],
  },
  {
    path: "settings/members",
    label: "Team & Roles",
    icon: Users,
    section: "ACCOUNT",
    anyPermission: ["team:read"],
  },
  {
    path: "settings/billing",
    label: "Billing",
    icon: Wallet,
    section: "ACCOUNT",
    anyPermission: ["billing:manage"],
  },
  {
    path: "settings",
    label: "Settings",
    icon: Settings,
    section: "ACCOUNT",
    anyPermission: ["settings:read"],
  },
];

const PLATFORM_MENU: MenuItem[] = [
  {
    path: "dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    section: "PLATFORM",
    anyPermission: ["admin:platform"],
  },
  {
    path: "businesses",
    label: "Businesses",
    icon: Building2,
    section: "PLATFORM",
    anyPermission: ["admin:platform"],
  },
  {
    path: "plans",
    label: "Plans & Pricing",
    icon: ClipboardList,
    section: "PLATFORM",
    anyPermission: ["admin:platform"],
  },
];

function hasAnyPermission(user: AuthUser, required: Permission[]): boolean {
  return required.some((perm) => user.permissions.includes(perm));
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

function BusinessDashboard({
  user,
  employeeCount,
}: {
  user: AuthUser;
  employeeCount: number;
}) {
  const canManageTeam = user.permissions.includes("team:read");
  const canManageEmployees = user.permissions.includes("employees:read");
  return (
    <Stack>
      <PageHeader
        title={`Welcome, ${user.name}`}
        subtitle={`${user.businessName ?? "Workspace"} · ${user.role}`}
      />
      {user.permissions.includes("tasks:read") && (
        <AssignedWork user={user} view="dashboard" />
      )}
      <Panel>
        <Stack gap="sm">
          <h2>Workspace ready</h2>
          <DescriptionList
            items={[
              { label: "Business", value: user.businessName ?? "—" },
              { label: "Signed in as", value: `${user.name} (${user.email})` },
              { label: "Role", value: user.role },
              { label: "Subscription", value: "Trial (14 days)" },
              ...(canManageEmployees
                ? [{ label: "AI employees", value: String(employeeCount) }]
                : []),
            ]}
          />
          <div className="ui-actions">
            {canManageEmployees && (
              <ButtonLink variant="primary" to="/app/employees">
                <Bot size={16} />{" "}
                {employeeCount === 0
                  ? "Hire your first AI employee"
                  : "Manage AI employees"}
              </ButtonLink>
            )}
            {canManageTeam && (
              <ButtonLink to="/app/settings/team">
                <Users size={16} /> Manage team & roles
              </ButtonLink>
            )}
          </div>
        </Stack>
      </Panel>
    </Stack>
  );
}

function PlatformDashboard({ user }: { user: AuthUser }) {
  return (
    <Stack>
      <PageHeader
        title="Platform overview"
        subtitle={`Signed in as ${user.email}`}
      />
      <Panel>
        <Stack gap="sm">
          <h2>Platform administration</h2>
          <p>
            Protected by PLATFORM_ADMIN role. Business inspection, plans, and
            number approvals are enabled in Step 5.
          </p>
        </Stack>
      </Panel>
    </Stack>
  );
}

function ModuleReadyPage({
  title,
  subtitle,
  description,
}: {
  title: string;
  subtitle: string;
  description: string;
}) {
  return (
    <Stack>
      <PageHeader title={title} subtitle={subtitle} />
      <Panel>
        <Stack gap="sm">
          <p>{description}</p>
          <div>
            <ButtonLink to="/app/dashboard">Back to dashboard</ButtonLink>
          </div>
        </Stack>
      </Panel>
    </Stack>
  );
}

function Shell({
  user,
  logout,
}: {
  user: AuthUser;
  logout: (message?: string) => void;
}) {
  const [more, setMore] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const online = useOnlineStatus();
  const { theme, toggle: toggleTheme } = useTheme();
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  const isAdmin = user.permissions.includes("admin:platform");
  const canReadEmployees = user.permissions.includes("employees:read");
  const employeesState = useEmployees(canReadEmployees ? user.id : null);
  const activeEmployeeCount = employeesState.employees.filter(
    (e) => !e.archived,
  ).length;
  const base = isAdmin ? "/admin/" : "/app/";
  const menu = (isAdmin ? PLATFORM_MENU : BUSINESS_MENU).filter((item) =>
    hasAnyPermission(user, item.anyPermission),
  );

  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(true);
  useEffect(() => setExpanded(true), [pathname]);
  const sections = Array.from(new Set(menu.map((item) => item.section)));

  const renderNav = (entries: MenuItem[]) =>
    entries.map(({ path, label, icon: Icon }) =>
      path === "employees" ? (
        <div
          key={path}
          role="group"
          aria-label="AI employees"
          hidden={collapsed && !more}
        >
          <NavLink
            to="/app/employees"
            className="ui-nav-link"
            aria-label="All employees"
            onClick={() => setMore(false)}
          >
            <Bot size={19} /> All employees <small>{activeEmployeeCount}</small>
          </NavLink>
          <button
            aria-label="Employee shortcuts"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "−" : "+"}
          </button>
          {expanded &&
            employeesState.employees
              .filter((e) => !e.archived)
              .map((e) => (
                <NavLink
                  key={e.id}
                  className="ui-nav-link"
                  to={"/app/employees/" + e.id + "/overview"}
                  onClick={() => setMore(false)}
                >
                  {e.name}
                </NavLink>
              ))}
          {user.permissions.includes("employees:write") && (
            <NavLink
              className="ui-nav-link"
              to="/app/employees/new"
              onClick={() => setMore(false)}
            >
              Hire an employee
            </NavLink>
          )}
        </div>
      ) : (
        <NavLink
          key={path}
          to={base + path}
          end={path === "settings"}
          className="ui-nav-link"
          onClick={() => setMore(false)}
          aria-label={label}
          title={collapsed ? label : undefined}
        >
          <Icon size={19} />
          <span>{label}</span>
        </NavLink>
      ),
    );

  const home = <Navigate to={`${base}dashboard`} replace />;

  const accountButton = (
    <button
      type="button"
      className="ui-user-btn"
      onClick={() => logout()}
      aria-label="Sign out"
      title="Sign out"
    >
      <Avatar name={user.name} />
      <span className="ui-user-meta">
        <strong>{user.name}</strong>
        <small>{user.role}</small>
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
        {sections.map((section) => (
          <div key={section}>
            <span className="ui-rail-label">{section}</span>
            <nav>
              {renderNav(menu.filter((item) => item.section === section))}
            </nav>
          </div>
        ))}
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
            <b>{user.businessName ?? "Platform admin"}</b>
          </div>
          <div className="ui-topbar-group">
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
          </div>
        </header>

        <main className="ui-main">
          {!online && (
            <Notice tone="warning" role="status">
              You appear to be offline. Changes cannot be saved until your
              connection returns.
            </Notice>
          )}
          <Suspense fallback={<Loading>Loading view…</Loading>}>
            <Routes>
              {isAdmin ? (
                <>
                  <Route
                    path="/admin/dashboard"
                    element={<PlatformDashboard user={user} />}
                  />
                  <Route
                    path="/admin/businesses"
                    element={<PlatformDashboard user={user} />}
                  />
                  <Route
                    path="/admin/payments"
                    element={
                      <div className="ui-billing">
                        <SampleDocument business="reachOut" />
                      </div>
                    }
                  />
                  <Route
                    path="/admin/plans"
                    element={<PlatformDashboard user={user} />}
                  />
                </>
              ) : (
                <>
                  <Route
                    path="/app/dashboard"
                    element={
                      <Enquiries user={user} view="dashboard">
                        <BusinessDashboard
                          user={user}
                          employeeCount={activeEmployeeCount}
                        />
                      </Enquiries>
                    }
                  />
                  <Route
                    path="/app/tasks"
                    element={<Enquiries user={user} view="tasks" />}
                  />
                  <Route
                    path="/app/leads"
                    element={<Enquiries user={user} view="leads" />}
                  />
                  <Route
                    path="/app/tasks/:id"
                    element={<CustomerTask user={user} view="tasks" />}
                  />
                  <Route
                    path="/app/leads/:id"
                    element={<Enquiries user={user} view="leads" />}
                  />
                  <Route
                    path="/app/employees"
                    element={
                      canReadEmployees ? (
                        employeesState.loading ? (
                          <Loading>Loading AI employees…</Loading>
                        ) : employeesState.loadError ? (
                          <Panel>
                            <Stack gap="sm">
                              <Notice tone="danger" role="alert">
                                Could not load AI employees.
                              </Notice>
                              <div>
                                <Button onClick={employeesState.refresh}>
                                  Retry
                                </Button>
                              </div>
                            </Stack>
                          </Panel>
                        ) : (
                          <EmployeeDirectory
                            employees={employeesState.employees}
                          />
                        )
                      ) : (
                        home
                      )
                    }
                  />
                  <Route
                    path="/app/employees/new"
                    element={
                      user.permissions.includes("employees:write") ? (
                        <EmployeeHirePage onCreate={employeesState.add} />
                      ) : (
                        home
                      )
                    }
                  />
                  <Route
                    path="/app/employees/:employeeId/:section?"
                    element={
                      canReadEmployees ? (
                        employeesState.loading ? (
                          <Loading>Loading AI employee…</Loading>
                        ) : (
                          <EmployeeDetailPage
                            employees={employeesState.employees}
                            update={employeesState.update}
                            saving={employeesState.dirty}
                            failed={Boolean(employeesState.saveError)}
                          />
                        )
                      ) : (
                        home
                      )
                    }
                  />
                  <Route
                    path="/app/campaigns"
                    element={
                      <ModuleReadyPage
                        title="Campaigns"
                        subtitle="Bulk calling queues and schedules"
                        description="No campaigns created yet."
                      />
                    }
                  />
                  <Route
                    path="/app/calls"
                    element={
                      <ModuleReadyPage
                        title="Calls"
                        subtitle="Conversations, recordings, transcripts, and outcomes"
                        description="No call records yet."
                      />
                    }
                  />
                  <Route
                    path="/app/reports"
                    element={
                      <ModuleReadyPage
                        title="Reports"
                        subtitle="Connect rate, conversion funnel, and usage"
                        description="No call analytics recorded yet."
                      />
                    }
                  />
                  <Route
                    path="/app/progress"
                    element={
                      canReadEmployees ? <Project view="progress" /> : home
                    }
                  />
                  <Route
                    path="/app/assignments"
                    element={
                      user.role === "OWNER" ? (
                        <Project view="assignments" />
                      ) : (
                        home
                      )
                    }
                  />
                  <Route
                    path="/app/calls/:id"
                    element={<Enquiries user={user} view="calls" />}
                  />
                  <Route
                    path="/app/settings/team"
                    element={
                      user.role === "OWNER" ? (
                        <Team token={user.id} />
                      ) : (
                        <Stack>
                          <h1>Only the business owner can manage this team.</h1>
                          <ButtonLink to="/app/dashboard">
                            Back to workspace
                          </ButtonLink>
                        </Stack>
                      )
                    }
                  />
                  <Route
                    path="/app/settings/members"
                    element={
                      user.permissions.includes("team:read") ? (
                        <StaffTeamPage
                          isOwner={user.permissions.includes("team:write")}
                        />
                      ) : (
                        <Panel>
                          <Stack>
                            <h1>
                              Only owners or managers can view team members.
                            </h1>
                            <ButtonLink to="/app/dashboard">
                              Back to dashboard
                            </ButtonLink>
                          </Stack>
                        </Panel>
                      )
                    }
                  />
                  <Route
                    path="/app/settings/billing"
                    element={
                      user.permissions.includes("billing:manage") ? (
                        <div className="ui-billing">
                          <Panel>
                            <h1>Billing & Wallet</h1>
                            <p>Example allowance</p>
                            <strong>300 min</strong>
                          </Panel>
                          <SampleDocument business={user.businessName ?? ""} />
                        </div>
                      ) : (
                        <Panel>
                          <Stack>
                            <h1>Only the business owner can view billing.</h1>
                            <ButtonLink to="/app/dashboard">
                              Back to dashboard
                            </ButtonLink>
                          </Stack>
                        </Panel>
                      )
                    }
                  />
                  <Route
                    path="/app/settings"
                    element={
                      <Stack>
                        <h1>Settings</h1>
                        <h2>Phone setup</h2>
                        <p>No number connected.</p>
                        {user.role === "OWNER" && (
                          <>
                            <ButtonLink to="/app/settings/team">
                              Team
                            </ButtonLink>
                            <ButtonLink to="/app/settings/billing">
                              Billing and usage
                            </ButtonLink>
                          </>
                        )}
                      </Stack>
                    }
                  />
                </>
              )}
              <Route path="*" element={home} />
            </Routes>
          </Suspense>
        </main>
      </section>

      {more && (
        <div className="ui-more-drawer">
          <nav>{renderNav(menu.slice(3))}</nav>
          {accountButton}
        </div>
      )}

      <nav className="ui-mobile-nav">
        {renderNav(menu.slice(0, 3))}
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
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [changed, change] = useState(false);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      const csrf = readCsrfFromCookie();
      try {
        const me = await api.me();
        if (mounted) {
          if (!csrf || csrf !== readCsrfFromCookie()) {
            change(true);
            sessionStorage.removeItem("lead-context");
            return;
          }
          setCsrfToken(csrf);
          setUser(me);
        }
      } catch (e) {
        if (
          e instanceof RequestError &&
          e.status === 403 &&
          e.message === ACCESS_CHANGED
        ) {
          if (mounted) {
            change(true);
            sessionStorage.removeItem("lead-context");
            if (csrf && csrf === readCsrfFromCookie())
              void api.logout().catch(() => {});
          }
          return;
        }
        if (!(e instanceof RequestError) || e.status !== 401) return;
        if (!mounted || csrf !== readCsrfFromCookie()) return;
        try {
          const refreshed = await api.refresh();
          if (mounted) setUser(refreshed.user);
        } catch {
          if (mounted) setUser(null);
        }
      } finally {
        if (mounted) setChecking(false);
      }
    }
    void restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  const logout = async (message = "") => {
    setChecking(true);
    await api.logout().catch(() => setCsrfToken(null));
    // An in-flight read can report revoked access as logout clears the cookies.
    // Keep the warning if another tab has established a replacement session.
    if (!readCsrfFromCookie()) change(false);
    setChecking(false);
    setUser(null);
    setNotice(message);
    sessionStorage.removeItem("lead-context");
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    if (!user) return;
    const onExpired = () => {
      setUser(null);
      setNotice("Your session has expired. Sign in again.");
      sessionStorage.removeItem("lead-context");
      queryClient.clear();
      navigate("/login", { replace: true });
    };
    const clearAccess = () => {
      change(true);
      setUser(null);
      sessionStorage.removeItem("lead-context");
      queryClient.clear();
    };
    const lost = () => {
      clearAccess();
      void api.logout().catch(() => {});
    };
    const recheck = () => {
      if (document.hidden) return;
      const token = getActiveSessionToken();
      void api.me().then((current) => {
        if (!token || token !== getActiveSessionToken()) return;
        if (
          current.id !== user.id ||
          current.businessId !== user.businessId ||
          current.role !== user.role ||
          current.permissions.length !== user.permissions.length ||
          current.permissions.some((permission) => !user.permissions.includes(permission))
        ) {
          setCsrfToken(null);
          clearAccess();
        }
      }).catch(() => {});
    };
    const tick = setInterval(recheck, 3000);
    document.addEventListener("visibilitychange", recheck);
    window.addEventListener("focus", recheck);
    window.addEventListener("session-replaced", clearAccess);
    window.addEventListener("access-changed", lost);
    window.addEventListener("session-expired", onExpired);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", recheck);
      window.removeEventListener("focus", recheck);
      window.removeEventListener("session-replaced", clearAccess);
      window.removeEventListener("access-changed", lost);
      window.removeEventListener("session-expired", onExpired);
    };
  }, [user, navigate]);

  const handleAuthenticated = (authenticated: AuthUser) => {
    setNotice("");
    setUser(authenticated);
    navigate(
      authenticated.role === "PLATFORM_ADMIN"
        ? "/admin/dashboard"
        : "/app/dashboard",
      { replace: true },
    );
  };

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--color-canvas)] text-[var(--color-ink)]">
        <Loading>Checking session…</Loading>
      </main>
    );
  }

  if (changed)
    return (
      <main className="ui-signin">
        <h1
          role="alert"
          ref={(node) => {
            node?.focus();
          }}
          tabIndex={-1}
        >
          {ACCESS_CHANGED}
        </h1>
        <Button
          onClick={() => {
            setCsrfToken(null);
            change(false);
            navigate("/login", { replace: true });
          }}
        >
          Choose account
        </Button>
      </main>
    );
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <LoginPage
              initialNotice={notice || undefined}
              onAuthenticated={handleAuthenticated}
            />
          }
        />
        <Route
          path="/signup"
          element={<SignupPage onAuthenticated={handleAuthenticated} />}
        />
        <Route path="/sign-in" element={<Navigate to="/login" replace />} />
        <Route path="/app/*" element={<Navigate to="/login" replace />} />
        <Route path="/admin/*" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <SessionProvider value={{ user, logout }}>
      <Shell key={user.id} user={user} logout={logout} />
    </SessionProvider>
  );
}
