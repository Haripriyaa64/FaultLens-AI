
import { useEffect, useState } from "react";
import {
  User,
  Bell,
  Shield,
  Database,
  Save,
  CheckCircle2,
  Settings2,
  Cpu,
  Globe,
  Monitor,
  ChevronRight,
  Info,
  Sparkles,
} from "lucide-react";
import Button from "../components/ui/Button";

type Preferences = {
  name: string;
  email: string;
  notifications: boolean;
};

const DEFAULT_PREFERENCES: Preferences = {
  name: "FaultLens Developer",
  email: "developer@faultlens.local",
  notifications: true,
};

const systemDetails = [
  {
    label: "Application",
    value: "FaultLens AI",
    icon: Sparkles,
    color: "text-violet-300",
  },
  {
    label: "Version",
    value: "0.1.0 · Development",
    icon: Monitor,
    color: "text-blue-300",
  },
  {
    label: "Frontend",
    value: "React + TypeScript",
    icon: Globe,
    color: "text-cyan-300",
  },
  {
    label: "Backend",
    value: "Not connected",
    icon: Database,
    color: "text-amber-300",
  },
  {
    label: "Vector database",
    value: "Not connected",
    icon: Database,
    color: "text-amber-300",
  },
  {
    label: "AI pipeline",
    value: "Not configured",
    icon: Cpu,
    color: "text-amber-300",
  },
];

function SectionTitle({
  icon: Icon,
  title,
  description,
  color = "text-violet-300",
  background = "bg-violet-400/10",
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  color?: string;
  background?: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${background} ${color}`}>
        <Icon size={22} strokeWidth={1.7} />
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight text-slate-100 md:text-2xl">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function PreferenceToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Enable notifications"
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-violet-400/50 focus:ring-offset-2 focus:ring-offset-[#111827] ${
        checked ? "bg-violet-500" : "bg-slate-600"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const [name, setName] = useState(DEFAULT_PREFERENCES.name);
  const [email, setEmail] = useState(DEFAULT_PREFERENCES.email);
  const [notifications, setNotifications] = useState(
    DEFAULT_PREFERENCES.notifications
  );
  const [message, setMessage] = useState("");
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("faultlens-profile");

      if (stored) {
        const parsed = JSON.parse(stored) as Partial<Preferences>;

        setName(parsed.name ?? DEFAULT_PREFERENCES.name);
        setEmail(parsed.email ?? DEFAULT_PREFERENCES.email);
        setNotifications(
          parsed.notifications ?? DEFAULT_PREFERENCES.notifications
        );
      }
    } catch {
      console.warn("Could not load saved FaultLens preferences.");
    }
  }, []);

  const updatePreference = (callback: () => void) => {
    callback();
    setIsSaved(false);
    setMessage("");
  };

  const save = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setMessage("Please enter a display name.");
      setIsSaved(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      setIsSaved(false);
      return;
    }

    try {
      localStorage.setItem(
        "faultlens-profile",
        JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          notifications,
        })
      );

      setName(cleanName);
      setEmail(cleanEmail);
      setIsSaved(true);
      setMessage("Your preferences have been saved.");
    } catch {
      setMessage("Unable to save preferences in this browser.");
      setIsSaved(false);
    }
  };

  return (
    <div className="page-content mx-auto max-w-5xl space-y-9 pb-12">
      {/* Page heading */}
      <header className="border-b border-[#293449] pb-7">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-400/[0.07] px-3 py-1.5 text-xs font-medium text-violet-300">
          <Settings2 size={14} />
          Workspace preferences
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">
          Settings
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-400">
          Manage your profile, notification preferences, and application
          configuration from one place.
        </p>
      </header>

      {/* Profile */}
      <section className="panel rounded-2xl p-6 md:p-8">
        <SectionTitle
          icon={User}
          title="Profile settings"
          description="Your personal identity within the FaultLens workspace."
        />

        <div className="grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Display name
            </span>
            <input
              className="input-field mt-2 w-full"
              type="text"
              placeholder="Enter your display name"
              value={name}
              onChange={(e) =>
                updatePreference(() => setName(e.target.value))
              }
            />
            <span className="mt-2 block text-xs text-slate-500">
              This name identifies your workspace profile.
            </span>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Email address
            </span>
            <input
              className="input-field mt-2 w-full"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) =>
                updatePreference(() => setEmail(e.target.value))
              }
            />
            <span className="mt-2 block text-xs text-slate-500">
              Used as your workspace contact information.
            </span>
          </label>
        </div>
      </section>

      {/* Notifications */}
      <section className="panel rounded-2xl p-6 md:p-8">
        <SectionTitle
          icon={Bell}
          title="Notifications"
          description="Choose which workspace updates you want to enable."
          color="text-blue-300"
          background="bg-blue-400/10"
        />

        <div className="flex items-center justify-between gap-5 rounded-xl border border-[#303a50] bg-[#141d2d]/70 p-5">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 text-blue-300">
              <Bell size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">
                Workspace notifications
              </p>
              <p className="mt-1.5 max-w-lg text-sm leading-6 text-slate-400">
                Enable notification preferences for bug analysis updates and
                workspace activity.
              </p>
              <p className="mt-2 text-xs font-medium text-slate-500">
                {notifications ? "Enabled" : "Disabled"}
              </p>
            </div>
          </div>

          <PreferenceToggle
            checked={notifications}
            onChange={(value) =>
              updatePreference(() => setNotifications(value))
            }
          />
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
          <Info size={14} className="mt-0.5 shrink-0" />
          This currently saves your notification preference locally.
          Actual email or browser notifications require backend integration.
        </p>
      </section>

      {/* System information */}
      <section className="panel rounded-2xl p-6 md:p-8">
        <SectionTitle
          icon={Database}
          title="System information"
          description="An overview of the technologies and services used by this application."
          color="text-emerald-300"
          background="bg-emerald-400/10"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          {systemDetails.map(({ label, value, icon: Icon, color }) => {
            const connected = value === "Connected";

            return (
              <div
                key={label}
                className="flex items-center gap-4 rounded-xl border border-[#303a50] bg-[#141d2d]/60 p-4 transition hover:border-[#46516b]"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] ${color}`}>
                  <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500">
                    {label}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-200">
                    {value}
                  </p>
                </div>

                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    connected ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                  title={connected ? "Connected" : "Not configured"}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.04] p-4">
          <Shield size={18} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <p className="text-sm font-semibold text-amber-200">
              Development configuration
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Backend services, vector storage, and the AI diagnosis pipeline
              will be configured as the project development progresses.
            </p>
          </div>
        </div>
      </section>

      {/* Application information */}
      <section className="rounded-2xl border border-[#303a50] bg-[#171f30]/60 p-6 md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-300">
              About
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-100">
              FaultLens AI
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Intelligent Bug Diagnosis Platform
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-400/10 text-violet-300">
            <Sparkles size={23} />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#303a50] pt-4">
          <span className="text-xs text-slate-500">
            Application version
          </span>
          <span className="text-xs font-medium text-slate-300">
            v0.1.0 · Development
          </span>
        </div>
      </section>

      {/* Save preferences */}
      <div className="flex flex-col gap-4 border-t border-[#293449] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-10">
          {message && (
            <p
              className={`flex items-center gap-2 text-sm ${
                isSaved ? "text-emerald-300" : "text-amber-300"
              }`}
              role="status"
            >
              {isSaved ? (
                <CheckCircle2 size={17} />
              ) : (
                <Info size={17} />
              )}
              {message}
            </p>
          )}

          {!message && !isSaved && (
            <p className="text-sm text-slate-400">
              You have unsaved changes.
            </p>
          )}

          {!message && isSaved && (
            <p className="text-sm text-slate-500">
              Your preferences are up to date.
            </p>
          )}
        </div>

        <Button onClick={save} disabled={isSaved}>
          <Save size={16} />
          Save preferences
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
