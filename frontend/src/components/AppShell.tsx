"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Code2,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Settings,
  TimerReset,
  GraduationCap,
  Bell,
  RotateCcw,
  ChevronLeft,
  Search,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AuthApiError, getCurrentUser, logoutFromServer, profileImageSrc } from "@/lib/auth";
import BrandMark from "@/components/BrandMark";

const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Study Timer", href: "/timer", icon: TimerReset },
  { label: "Learning Tasks", href: "/tasks", icon: ListChecks },
  { label: "Learning Journal", href: "/journal", icon: BookOpen },
  { label: "Coding Practice", href: "/coding", icon: Code2 },
  { label: "My Subjects", href: "/subjects", icon: GraduationCap },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Analytics & Reports", href: "/analytics", icon: BarChart3 },
  { label: "Revision Planner", href: "/revisions", icon: RotateCcw },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [light, setLight] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authError, setAuthError] = useState("");
  const avatarImageUrl = profileImageSrc(profileImageUrl);
  const pageLabel = navigation.find((item) => item.href === pathname)?.label ?? "Learning workspace";

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("devtrack-theme");
    const lightTheme = savedTheme === "light";
    setLight(lightTheme);
    document.documentElement.dataset.theme = lightTheme ? "light" : "dark";

    const syncUser = async () => {
      const savedUser = window.localStorage.getItem("devtrack-user");
      if (!savedUser) {
        setLoggedIn(false);
        setUserName("");
        setUserEmail("");
        setProfileImageUrl(null);
        return;
      }

      try {
        const user = await getCurrentUser();
        window.localStorage.setItem("devtrack-user", JSON.stringify(user));
        setLoggedIn(true);
        setUserName(user.name);
        setUserEmail(user.email);
        setProfileImageUrl(user.profileImageUrl ?? null);
        setProfileImageFailed(false);
        setAuthError("");
      } catch (error) {
        window.localStorage.removeItem("devtrack-user");
        window.localStorage.removeItem("devtrack-token");
        setLoggedIn(false);
        setUserName("");
        setUserEmail("");
        setProfileImageUrl(null);
        if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
          setAuthError("");
        } else {
          setAuthError(error instanceof Error ? error.message : "Could not verify your session.");
        }
      }
    };

    syncUser();
    window.addEventListener("devtrack-auth-changed", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("devtrack-auth-changed", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleTheme() {
    const nextLight = !light;
    setLight(nextLight);
    document.documentElement.dataset.theme = nextLight ? "light" : "dark";
    window.localStorage.setItem("devtrack-theme", nextLight ? "light" : "dark");
  }

  async function logout() {
    setAuthError("");
    try {
      await logoutFromServer();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not log out from the server.");
      return;
    }
    window.localStorage.removeItem("devtrack-user");
    window.localStorage.removeItem("devtrack-token");
    setLoggedIn(false);
    setUserName("");
    setUserEmail("");
    setProfileImageUrl(null);
    setProfileOpen(false);
    window.dispatchEvent(new Event("devtrack-auth-changed"));
    router.push("/");
  }

  if (pathname === "/login" || pathname === "/register") {
    return <>{children}</>;
  }

  return (
    <div className={light ? "light-shell min-h-screen w-full" : "min-h-screen w-full bg-[#090b10] text-zinc-100"}>
      <div className="mx-auto flex min-h-screen w-full max-w-[90rem]">
      <aside className={`sticky top-0 z-20 hidden h-screen shrink-0 self-start border-r border-white/6 bg-[#0d1017] transition-[width] md:flex md:flex-col ${collapsed ? "w-16" : "w-60"}`}>
        <div className="flex h-16 items-center px-4">
          <BrandMark size={32} />
          {!collapsed && (
            <div className="ml-3 overflow-hidden">
          <p className="text-sm font-semibold">SkillOrbit</p>
              <p className="text-[9px] uppercase tracking-[0.16em] text-zinc-500">Learn Practice Track</p>
            </div>
          )}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active ? "bg-white/8 text-white" : "text-zinc-400 hover:bg-white/4 hover:text-zinc-200"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <item.icon className="size-4 shrink-0" />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>
        <div className="m-3 space-y-1">
          <Link href="/settings" className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 hover:bg-white/4 ${collapsed ? "justify-center" : ""}`}>
            <Settings className="size-4" /> {!collapsed && "Settings"}
          </Link>
          <button onClick={() => setCollapsed((value) => !value)} className="flex w-full items-center justify-center rounded-lg p-2 text-zinc-600 hover:text-zinc-300" aria-label="Collapse sidebar">
            <ChevronLeft className={`size-4 transition ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-white/6 bg-[#090b10]/95 px-2 backdrop-blur md:px-8">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2 md:hidden">
              <BrandMark size={28} />
              <div className="min-w-0">
                <p className="truncate whitespace-nowrap text-xs font-semibold leading-4 sm:text-sm">SkillOrbit</p>
                <h1 className="truncate whitespace-nowrap text-[10px] leading-3 text-zinc-500 sm:text-xs sm:text-zinc-300">{pageLabel}</h1>
              </div>
            </div>
            <h1 className="hidden truncate whitespace-nowrap text-sm font-semibold md:block">{pageLabel}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button onClick={() => setMobileMenuOpen((open) => !open)} className="rounded-lg border border-white/8 p-1.5 text-zinc-400 md:hidden sm:p-2" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}>
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
            <button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 rounded-lg border border-white/8 p-1.5 text-xs text-zinc-500 sm:px-3 sm:py-2" aria-label="Search">
              <Search className="size-3.5" /> <span className="hidden sm:inline">Search</span>
            </button>
            <button onClick={() => setNotificationsOpen((value) => !value)} className="relative rounded-lg border border-white/8 p-1.5 text-zinc-400 sm:p-2" aria-label="Notifications"><Bell className="size-4" />{notificationsOpen && <span className="absolute right-10 top-10 z-50 w-72 rounded-xl border border-white/10 bg-[#11151d] p-4 text-left text-xs text-zinc-300 shadow-2xl">No new notifications</span>}</button>
            <button onClick={toggleTheme} className="rounded-lg border border-white/8 px-1.5 py-2 text-[11px] text-zinc-400 sm:px-3 sm:text-xs">
              {light ? "Dark" : "Light"}
            </button>
            {loggedIn ? (
              <div className="relative">
                <button onClick={() => setProfileOpen((open) => !open)} className="flex items-center gap-2 rounded-lg border border-white/8 px-2 py-1.5 text-left hover:bg-white/5" aria-label="Open profile menu">
                  <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-violet-500/20 text-xs font-semibold text-violet-200 ring-1 ring-violet-400/30">{avatarImageUrl && !profileImageFailed ? <img src={avatarImageUrl} alt="" crossOrigin={profileImageUrl === "/api/profile/image" ? "use-credentials" : undefined} onError={() => setProfileImageFailed(true)} className="size-full object-cover" /> : userName.slice(0, 1).toUpperCase()}</span>
                  <span className="hidden max-w-28 truncate text-xs text-zinc-300 lg:block">{userName}</span>
                  <ChevronDown className="hidden size-3 text-zinc-500 lg:block" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-white/10 bg-[#11151d] p-2 shadow-2xl">
                    <div className="border-b border-white/8 px-3 py-2">
                      <p className="truncate text-sm font-medium text-zinc-200">{userName}</p>
                      <p className="truncate text-xs text-zinc-500">{userEmail}</p>
                    </div>
                    <Link onClick={() => setProfileOpen(false)} href="/settings" className="mt-1 block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/5">Profile & settings</Link>
                    <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-300 hover:bg-white/5"><LogOut className="size-4" /> Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="rounded-lg bg-violet-500 px-1.5 py-2 text-xs font-semibold text-white hover:bg-violet-400 sm:px-3">Log in</Link>
            )}
          </div>
          {mobileMenuOpen && (
            <nav className="absolute inset-x-0 top-16 z-40 border-b border-white/8 bg-[#0d1017] p-3 shadow-xl md:hidden">
              <div className="grid grid-cols-2 gap-1">
                {navigation.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-3 text-xs ${pathname === item.href ? "bg-white/8 text-white" : "text-zinc-400 hover:bg-white/5"}`}>
                    <item.icon className="size-4 shrink-0" /> {item.label}
                  </Link>
                ))}
                <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-3 text-xs text-zinc-400 hover:bg-white/5"><Settings className="size-4" /> Settings</Link>
              </div>
            </nav>
          )}
        </header>
        {children}
        {authError && <div role="alert" className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-red-400/30 bg-red-950 px-4 py-3 text-sm text-red-100 shadow-xl">{authError}</div>}
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-20 backdrop-blur-sm" onMouseDown={() => setSearchOpen(false)}>
            <div className="w-[min(560px,calc(100%-32px)] rounded-xl border border-white/10 bg-[#11151d] p-3 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
              <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3">
                <Search className="size-4 text-zinc-500" />
                <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 flex-1 bg-transparent text-sm outline-none" placeholder="Search pages and features..." />
                <kbd className="rounded border border-white/10 px-2 py-1 text-[10px] text-zinc-500">ESC</kbd>
              </div>
              <div className="mt-2 space-y-1">
                {navigation.filter((item) => item.label.toLowerCase().includes(search.toLowerCase())).map((item) => (
                  <button key={item.href} onClick={() => { setSearchOpen(false); setSearch(""); router.push(item.href); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-zinc-300 hover:bg-white/5">
                    <item.icon className="size-4 text-violet-400" /> {item.label}
                  </button>
                ))}
                {navigation.filter((item) => item.label.toLowerCase().includes(search.toLowerCase())).length === 0 && <p className="px-3 py-8 text-center text-sm text-zinc-600">No results found</p>}
              </div>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
