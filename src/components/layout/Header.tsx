
import { Bell, Search, Command } from "lucide-react";
import { useLocation } from "react-router-dom";

const titles: Record<string, string> = {
  "/": "Overview",
  "/analysis": "Bug Analysis",
  "/history": "Analysis History",
  "/settings": "Settings",
};

export default function Header() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#202a3d] bg-[#0b101c]/90 px-5 backdrop-blur-xl md:px-8">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-500">Workspace / FaultLens</p>
        <h2 className="font-display text-lg font-semibold text-white">
          {titles[location.pathname] || "Workspace"}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-[#29334a] bg-[#111827] px-3 py-2 text-xs text-slate-500 lg:flex">
          <Search size={14} />
          <span>Search workspace</span>
          <span className="ml-5 flex items-center gap-1 rounded border border-[#354057] px-1.5 py-0.5"><Command size={10} /> K</span>
        </div>
        <button aria-label="Notifications" className="relative rounded-xl border border-[#29334a] bg-[#111827] p-2.5 text-slate-400 hover:text-white">
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400" />
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/15 text-sm font-bold text-violet-300">
          FL
        </div>
      </div>
    </header>
  );
}
