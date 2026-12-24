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
    accent: "#FF9933",
    accentSecondary: "#FFC15E",
    accentText: "text-[#FF9933]",
    heroGlow: "from-[#FF9933]/25 via-[#FFC15E]/10 to-transparent",
    badgeBg: "bg-[#FF9933]/15 border-[#FF9933]/35",
    badgeText: "text-[#FFC15E]",
    buttonPrimary:
      "bg-gradient-to-r from-[#FF9933] to-[#E67E00] hover:from-[#FFA74D] hover:to-[#FF9933] text-black font-bold shadow-[0_0_24px_rgba(255,153,51,0.3)]",
  },
  gaming: {
    key: "gaming",
    label: "ROG & Gaming RGB Arena",
    isDark: true,
    bgPage: "bg-[#05050C]",
    bgSurface: "bg-[#0B0B18]",
    bgCard: "bg-[#101022]",
    textPrimary: "text-white",
    textSecondary: "text-slate-300",
    border: "border-purple-500/30",
    accent: "#A855F7",
    accentSecondary: "#00F5FF",
    accentText: "text-[#00F5FF]",
    heroGlow: "from-[#FF007F]/25 via-[#A855F7]/20 to-[#00F5FF]/15",
    badgeBg: "bg-purple-500/20 border-cyan-400/40",
    badgeText: "text-[#00F5FF]",
    buttonPrimary:
      "bg-gradient-to-r from-[#FF007F] via-[#A855F7] to-[#2563EB] hover:opacity-95 text-white font-bold shadow-[0_0_28px_rgba(168,85,247,0.4)]",
  },
  business: {
    key: "business",
    label: "Working & Professional Laptops",
    isDark: false,
    bgPage: "bg-[#FAF5EE]",
    bgSurface: "bg-[#FFFDF9]",
    bgCard: "bg-white",
    textPrimary: "text-[#1F1A17]",
    textSecondary: "text-[#6B5E53]",
    border: "border-[#E6DAC8]",
    accent: "#D97706",
    accentSecondary: "#F59E0B",
    accentText: "text-[#B45309]",
    heroGlow: "from-amber-400/20 via-orange-200/25 to-transparent",
    badgeBg: "bg-[#FEF3C7] border-[#FDE68A]",
    badgeText: "text-[#B45309]",
    buttonPrimary: "bg-[#D97706] hover:bg-[#B45309] text-white font-semibold shadow-sm",
  },
  creator: {
    key: "creator",
    label: "ProArt & Creator Studio",
    isDark: true,
    bgPage: "bg-[#111018]",
    bgSurface: "bg-[#181622]",
    bgCard: "bg-[#1D1B2A]",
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
    label: "Everyday & Student Laptops",
    isDark: false,
    bgPage: "bg-[#FFF9F2]",
    bgSurface: "bg-white",
    bgCard: "bg-white",
    textPrimary: "text-[#221C18]",
    textSecondary: "text-[#6D6259]",
    border: "border-[#EADFD1]",
    accent: "#EA580C",
    accentSecondary: "#F59E0B",
    accentText: "text-[#C2410C]",
    heroGlow: "from-amber-300/25 via-yellow-100/40 to-transparent",
    badgeBg: "bg-amber-100 border-amber-200",
    badgeText: "text-amber-900",
    buttonPrimary: "bg-[#D97706] hover:bg-[#B45309] text-white font-semibold shadow-sm",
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
    accent: "#FF9933",
    accentSecondary: "#38BDF8",
    accentText: "text-[#FFC15E]",
    heroGlow: "from-[#FF9933]/20 via-sky-500/10 to-transparent",
    badgeBg: "bg-[#FF9933]/15 border-[#FF9933]/30",
    badgeText: "text-[#FFC15E]",
    buttonPrimary: "bg-[#FF9933] hover:bg-[#FFA74D] text-black font-bold",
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
    accent: "#FF9933",
    accentSecondary: "#FFC15E",
    accentText: "text-[#FF9933]",
    heroGlow: "from-[#FF9933]/20 via-zinc-800/20 to-transparent",
    badgeBg: "bg-[#FF9933]/15 border-[#FF9933]/30",
    badgeText: "text-[#FFC15E]",
    buttonPrimary: "bg-[#FF9933] hover:bg-[#FFA74D] text-black font-bold",
  },
};

export function getThemeByKey(key?: string | null): CategoryTheme {
  if (!key) return CATEGORY_THEMES.default;
  return CATEGORY_THEMES[key as CategoryThemeKey] ?? CATEGORY_THEMES.default;
}
