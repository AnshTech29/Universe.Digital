export interface PromoBannerItem {
  id: string;
  slot: "hero_slide" | "wide_pair" | "full_strip";
  title: string;
  subtitle?: string;
  href: string;
  imageUrl: string;
  customImageOnly?: boolean;
  enabled: boolean;
}

export const DEFAULT_PROMO_BANNERS: PromoBannerItem[] = [
  {
    id: "hero-banner-1",
    slot: "hero_slide",
    title: "ASUS Premium Store - UNIVERSE Flagship Banner",
    subtitle: "ROG Gaming · Zenbook OLED · ProArt Studio · Bhayandar West",
    href: "/catalog",
    imageUrl: "/images/hero-rig.jpg",
    customImageOnly: true,
    enabled: true,
  },
  {
    id: "wide-banner-1",
    slot: "wide_pair",
    title: "Gaming & RTX Series",
    subtitle: "Explore ROG Strix, TUF Gaming & RTX GPUs",
    href: "/category/gaming",
    imageUrl: "/images/rog-strix-rgb.jpg",
    customImageOnly: true,
    enabled: true,
  },
  {
    id: "wide-banner-2",
    slot: "wide_pair",
    title: "Office, Creator & Student Laptops",
    subtitle: "Zenbook OLED, ProArt & Vivobook Lineup",
    href: "/category/business",
    imageUrl: "/images/zenbook-pro-blue.jpg",
    customImageOnly: true,
    enabled: true,
  },
];
