import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  GitCompare,
  History,
  Inbox,
  LayoutTemplate,
  Library,
  Menu,
  MessageSquareText,
  Scale,
  Settings,
  X,
} from "lucide-react";
import { ROLE_LABEL } from "@/lib/uw/access";
import { DEMO_PROVIDER, DEMO_RULESET, type Role } from "@/lib/uw/types";
import { useUw } from "@/lib/uw/store";
import { ProcessStrip } from "@/components/process";
import { cn } from "@/lib/cn";

const NAV = [
  { to: "/history", zh: "紀錄", en: "History", icon: History, exact: false },
  { to: "/", zh: "核保收件", en: "Intake", icon: Inbox, exact: true },
  { to: "/templates", zh: "摘要模板", en: "Summary templates", icon: LayoutTemplate, exact: false },
  { to: "/library", zh: "指引庫", en: "Guidelines", icon: Library, exact: false },
  { to: "/assistant", zh: "AI 助手", en: "AI Assistant", icon: MessageSquareText, exact: false },
  { to: "/scenarios", zh: "情景分析", en: "Scenarios", icon: GitCompare, exact: false },
  { to: "/governance", zh: "管治", en: "Governance", icon: Scale, exact: false },
  { to: "/settings", zh: "設定", en: "Settings", icon: Settings, exact: false },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="grid gap-1">
      {NAV.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-muted"
            activeProps={{ className: "flex min-h-11 items-center gap-3 rounded-md bg-raised px-3 text-sm text-fg" }}
          >
            <Icon className="size-4 shrink-0 text-copper" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block">{item.zh}</span>
              <span className="block text-xs text-faint">{item.en}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const role = useUw((s) => s.role);
  const setRole = useUw((s) => s.setRole);
  const notice = useUw((s) => s.notice);
  const setNotice = useUw((s) => s.setNotice);
  const selected = useUw((s) => s.cases.find((item) => item.id === s.selectedCaseId) ?? null);

  useEffect(() => {
    void useUw.persist.rehydrate();
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <div className="min-h-dvh">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-copper focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className="border-b border-line bg-amber-bg px-4 py-3 text-sm text-amber">
        <p>示範。電郵、公司同規則都是虛構，不是公司指引。請勿上載真實客戶或經紀電郵。</p>
        <p className="text-amber/80">Demo only. The emails, companies and rules are fictional, not company guidelines. Do not upload a real client or broker email.</p>
      </div>
      <div className="md:grid md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden max-h-dvh flex-col gap-6 overflow-y-auto border-r border-line px-3 py-4 md:flex">
          <div>
            <p className="font-serif text-xl text-fg">UW Intelligence</p>
            <p className="text-xs text-muted">紀錄用來跳帳戶。新單一開就係收件。</p>
          </div>
          <NavLinks />
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-line bg-bg/95 px-3 py-2 backdrop-blur-sm">
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-md border border-line md:hidden" aria-label="開啟選單 Open menu" onClick={() => setOpen(true)}>
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">
                {selected ? (
                  <Link to="/cases/$caseId" params={{ caseId: selected.id }} className="font-medium">
                    {selected.title}
                  </Link>
                ) : (
                  <span className="text-muted">未開個案 · No case open</span>
                )}
                {selected ? <span className="text-muted"> · {selected.lob}</span> : null}
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              <span className="hidden sm:inline">示範角色</span>
              <select
                aria-label="Demo role"
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                className="min-h-11 rounded-md border border-line bg-surface px-2 text-sm text-fg"
              >
                {(Object.keys(ROLE_LABEL) as Role[]).map((key) => (
                  <option key={key} value={key}>{ROLE_LABEL[key]}</option>
                ))}
              </select>
            </label>
          </header>
          {notice ? (
            <div className="flex items-start justify-between gap-3 border-b border-line bg-raised px-4 py-2 text-sm" role="status">
              <p>{notice}</p>
              <button type="button" className="min-h-11 px-2 text-muted" onClick={() => setNotice("")}>關閉</button>
            </div>
          ) : null}
          <main id="content" className="px-4 py-5 sm:px-6">
            <ProcessStrip />
            <Outlet />
            <p className="mt-10 text-xs text-faint">
              示範規則，不會代替核保決定。 Ruleset {DEMO_RULESET} · Provider {DEMO_PROVIDER}
            </p>
          </main>
        </div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-30 overflow-y-auto bg-bg md:hidden">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <div>
              <p className="font-serif text-xl">UW Intelligence</p>
              <p className="text-xs text-muted">History moves between accounts. A new file starts at intake.</p>
            </div>
            <button type="button" className="inline-flex size-11 items-center justify-center" aria-label="關閉選單 Close menu" onClick={() => setOpen(false)}>
              <X className="size-5" />
            </button>
          </div>
          <div className="px-3 py-4">
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function pageTitle(title: string, lede: string) {
  return (
    <header className="mb-5 max-w-3xl">
      <h1 className="font-serif text-3xl text-fg sm:text-4xl">{title}</h1>
      <p className={cn("mt-2 text-sm text-muted")}>{lede}</p>
    </header>
  );
}
