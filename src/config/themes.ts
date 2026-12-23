export type CategoryThemeKey =
  | "default"
  | "gaming"
  | "business"
  | "creator"
  | "student"
  | "desktops"
  | "accessories";

export interface CategoryTheme {
  key: CategoryThemeKey;
  label: string;
  isDark: boolean;
  bgPage: string;
  bgSurface: string;
  bgCard: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentSecondary: string;
  accentText: string;
  heroGlow: string;
  badgeBg: string;
  badgeText: string;
  buttonPrimary: string;
}

export const CATEGORY_THEMES: Record<CategoryThemeKey, CategoryTheme> = {
  default: {
    key: "default",
    label: "Flagship Tech",
    isDark: true,
    bgPage: "bg-[#090909]",
    bgSurface: "bg-[#111111]",
    bgCard: "bg-[#141414]",
    textPrimary: "text-white",
    textSecondary: "text-zinc-400",
    border: "border-[#292929]",
    accent: "#FF6A00",
    accentSecondary: "#FF9D42",
    accentText: "text-[#FF6A00]",
    heroGlow: "from-[#FF6A00]/25 via-[#FF9D42]/10 to-transparent",
    badgeBg: "bg-[#FF6A00]/15 border-[#FF6A00]/30",
    badgeText: "text-[#FF9D42]",
    buttonPrimary: "bg-[#FF6A00] hover:bg-[#e55f00] text-white shadow-[0_0_25px_rgba(255,106,0,0.3)]",
  },
  gaming: {
    key: "gaming",
    label: "ROG & Gaming Arena",
    isDark: true,
    bgPage: "bg-[#07070F]",
    bgSurface: "bg-[#0D0D1A]",
    bgCard: "bg-[#121224]",
    textPrimary: "text-white",
    textSecondary: "text-slate-400",
    border: "border-purple-500/25",
    accent: "#A855F7",
    accentSecondary: "#00F5FF",
    accentText: "text-[#00F5FF]",
    heroGlow: "from-purple-600/30 via-blue-600/20 to-cyan-400/10",
    badgeBg: "bg-purple-500/15 border-cyan-400/30",
    badgeText: "text-[#00F5FF]",
    buttonPrimary:
      "bg-gradient-to-r from-[#A855F7] to-[#2563EB] hover:from-[#9333EA] hover:to-[#1D4ED8] text-white shadow-[0_0_28px_rgba(168,85,247,0.35)]",
  },
  business: {
    key: "business",
    label: "Business & Executive",
    isDark: false,
    bgPage: "bg-[#F8FAFC]",
    bgSurface: "bg-white",
    bgCard: "bg-white",
    textPrimary: "text-[#0F172A]",
    textSecondary: "text-slate-600",
    border: "border-slate-200",
    accent: "#2563EB",
    accentSecondary: "#1E40AF",
    accentText: "text-[#2563EB]",
    heroGlow: "from-blue-500/10 via-sky-200/30 to-transparent",
    badgeBg: "bg-[#DBEAFE] border-blue-200",
    badgeText: "text-[#1D4ED8]",
    buttonPrimary: "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm",
  },
  creator: {
    key: "creator",
    label: "ProArt & Creator Studio",
    isDark: true,
    bgPage: "bg-[#111116]",
    bgSurface: "bg-[#181822]",
    bgCard: "bg-[#1C1C28]",
    textPrimary: "text-white",
    textSecondary: "text-zinc-400",
    border: "border-violet-500/25",
    accent: "#8B5CF6",
    accentSecondary: "#EC4899",
    accentText: "text-violet-400",
    heroGlow: "from-violet-600/25 via-fuchsia-500/15 to-transparent",
    badgeBg: "bg-violet-500/15 border-fuchsia-500/30",
    badgeText: "text-fuchsia-300",
    buttonPrimary:
      "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-[0_0_24px_rgba(139,92,246,0.3)]",
  },
  student: {
    key: "student",
    label: "Student & Everyday",
    isDark: false,
    bgPage: "bg-[#F4FBF9]",
    bgSurface: "bg-white",
    bgCard: "bg-white",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-600",
    border: "border-teal-200/80",
    accent: "#0D9488",
    accentSecondary: "#10B981",
    accentText: "text-teal-600",
    heroGlow: "from-teal-500/15 via-emerald-200/25 to-transparent",
    badgeBg: "bg-teal-50 border-teal-200",
    badgeText: "text-teal-700",
    buttonPrimary: "bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm",
  },
  desktops: {
    key: "desktops",
    label: "Workstations & Desktops",
    isDark: true,
    bgPage: "bg-[#0B0F14]",
    bgSurface: "bg-[#121821]",
    bgCard: "bg-[#151D28]",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-400",
    border: "border-slate-700/70",
    accent: "#F59E0B",
    accentSecondary: "#38BDF8",
    accentText: "text-amber-400",
    heroGlow: "from-amber-500/20 via-sky-500/10 to-transparent",
    badgeBg: "bg-amber-500/15 border-amber-500/30",
    badgeText: "text-amber-300",
    buttonPrimary: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold",
  },
  accessories: {
    key: "accessories",
    label: "Peripherals & Components",
    isDark: true,
    bgPage: "bg-[#090909]",
    bgSurface: "bg-[#121212]",
    bgCard: "bg-[#161616]",
    textPrimary: "text-white",
    textSecondary: "text-zinc-400",
    border: "border-zinc-800",
    accent: "#FF6A00",
    accentSecondary: "#FF9D42",
    accentText: "text-[#FF6A00]",
    heroGlow: "from-[#FF6A00]/20 via-zinc-800/20 to-transparent",
    badgeBg: "bg-[#FF6A00]/15 border-[#FF6A00]/30",
    badgeText: "text-[#FF9D42]",
    buttonPrimary: "bg-[#FF6A00] hover:bg-[#e55f00] text-white",
  },
};

export function getThemeByKey(key?: string | null): CategoryTheme {
  if (!key) return CATEGORY_THEMES.default;
  return CATEGORY_THEMES[key as CategoryThemeKey] ?? CATEGORY_THEMES.default;
}
