
import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Bug,
  History,
  Settings,
  ShieldCheck,
  Zap,
  CircleHelp,
  ShieldAlert,
  BrainCircuit,
  Wrench,
  CopyCheck,
} from "lucide-react";

const links = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Bug Analysis", path: "/analysis", icon: Bug },
  { label: "Parser Agent", path: "/agents/parser", icon: Activity },
  { label: "Triage Agent", path: "/agents/triage", icon: ShieldAlert },
  {
    label: "Root Cause Agent",
    path: "/agents/root-cause",
    icon: BrainCircuit,
  },
  {
    label: "Duplicate Detection Agent",
    path: "/agents/duplicates",
    icon: CopyCheck,
  },
  {
    label: "Fix Recommendation Agent",
    path: "/agents/fix-recommendation",
    icon: Wrench,
  },
  { label: "History", path: "/history", icon: History },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="app-sidebar fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-[#202a3d] bg-[#0b101c] px-4 py-6">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-900/40">
          <Activity size={23} className="text-white" />
        </div>

        <div className="brand-label">
          <h1 className="font-display text-lg font-bold tracking-tight text-white">
            FaultLens<span className="text-violet-400"> AI</span>
          </h1>

          <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
            Intelligent debugging
          </p>
        </div>
      </div>

      <div className="nav-label mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
        Workspace
      </div>

      <nav className="flex flex-col gap-2">
        {links.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            title={label}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                isActive
                  ? "border border-violet-500/20 bg-violet-500/10 text-violet-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="nav-label mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
        System
      </div>

      <div className="nav-label rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-400">
          <ShieldCheck size={16} />
          System status
        </div>

        <p className="text-xs text-slate-400">Frontend running</p>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full w-full rounded-full bg-emerald-500" />
        </div>
      </div>

      <div className="sidebar-footer mt-auto border-t border-[#202a3d] pt-5">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600">
            <Zap size={17} />
          </div>

          <div>
            <p className="text-xs font-semibold text-white">
              FaultLens Workspace
            </p>
            <p className="text-[11px] text-slate-500">Developer edition</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 px-2 text-xs text-slate-500">
          <CircleHelp size={14} />
          Version 0.1.0
        </div>
      </div>
    </aside>
  );
}
