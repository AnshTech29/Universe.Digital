import { Link } from "react-router-dom";
import { Clock, ExternalLink, HeartHandshake, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-[#292929] bg-[#070707] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9933] to-[#FFC15E] font-extrabold text-black">
                U
              </div>
              <div>
                <div className="font-bold text-white text-lg">
                  Universe<span className="text-[#FF9933]">.Digital</span>
                </div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                  {SITE_CONFIG.legalStoreName}
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-500">{SITE_CONFIG.hindiStoreName}</p>
            <p className="text-sm leading-relaxed">{SITE_CONFIG.description}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#141414] px-3 py-1.5 text-xs text-white">
              <Star className="h-3.5 w-3.5 fill-[#FFC15E] text-[#FFC15E]" />
              <span>
                <strong>{SITE_CONFIG.rating.score}</strong> ({SITE_CONFIG.rating.reviewCount} Google Reviews)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SITE_CONFIG.storeAttributes.map((attr) => (
                <span
                  key={attr.key}
                  className="inline-flex items-center gap-1 rounded-full border border-[#292929] bg-[#111111] px-2.5 py-0.5 text-[10px] text-zinc-300"
                >
                  <HeartHandshake className="h-3 w-3 text-[#FF9933]" />
                  {attr.label}
                </span>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Categories</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/category/gaming" className="hover:text-[#FFC15E]">
                  Gaming Laptops (ROG & TUF)
                </Link>
              </li>
              <li>
                <Link to="/category/business" className="hover:text-[#FFC15E]">
                  Working & Zenbook OLED
                </Link>
              </li>
              <li>
                <Link to="/category/creator" className="hover:text-[#FFC15E]">
                  Creator & ProArt Studio
                </Link>
              </li>
              <li>
                <Link to="/category/student" className="hover:text-[#FFC15E]">
                  Student & Vivobook Series
                </Link>
              </li>
              <li>
                <Link to="/category/desktops" className="hover:text-[#FFC15E]">
                  Custom Desktops & Workstations
                </Link>
              </li>
              <li>
                <Link to="/category/accessories" className="hover:text-[#FFC15E]">
                  GPUs & Peripherals
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links & Policies */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Platform & Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white">
                  Repairs & Upgrade Services
                </Link>
              </li>
              <li>
                <Link to="/sell-your-device" className="hover:text-white">
                  Sell Your Laptop
                </Link>
              </li>
              <li>
                <Link to="/request-quote" className="hover:text-white">
                  Request Bulk / Custom Quote
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/returns" className="hover:text-white">
                  Return & Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Details */}
          <div className="space-y-3 text-sm">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Visit Our Showroom</h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#FF9933] mt-0.5" />
              <span>
                {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.landmark}, {SITE_CONFIG.address.city},{" "}
                {SITE_CONFIG.address.state} {SITE_CONFIG.address.pincode}
              </span>
            </p>
            <p className="text-xs text-zinc-500">Plus Code: {SITE_CONFIG.address.plusCode}</p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#FF9933]" />
              <span>{SITE_CONFIG.hours.summary}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#FF9933]" />
              <a href={SITE_CONFIG.contact.phoneHref} className="text-white hover:text-[#FFC15E]">
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={SITE_CONFIG.contact.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF9933] px-4 py-2 text-xs font-bold text-black hover:bg-[#FFC15E]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Store
              </a>
              <a
                href={SITE_CONFIG.address.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#292929] px-4 py-2 text-xs font-medium text-white hover:border-zinc-600"
              >
                Google Maps
              </a>
              <a
                href={SITE_CONFIG.contact.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#292929] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-600"
              >
                Grexa Profile <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#292929] pt-8 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.legalStoreName} ({SITE_CONFIG.brandName}). All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="text-zinc-500 hover:text-zinc-300">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
