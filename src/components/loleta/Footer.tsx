import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Instagram, MessageCircle } from "lucide-react";
import logoUrl from "@/assets/loleta-logo.png";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";

function safeExternalUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatWhatsAppUrl(value?: string): string | null {
  const trimmed = (value || "").trim();
  if (/^https?:\/\//i.test(trimmed)) return safeExternalUrl(trimmed);
  const digits = formatWhatsAppDigits(trimmed);
  return digits ? safeExternalUrl(`https://wa.me/${digits}`) : null;
}

function formatInstagramUrl(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return safeExternalUrl(trimmed);
  const handle = trimmed.replace(/^@/, "");
  return handle ? safeExternalUrl(`https://instagram.com/${handle}`) : null;
}

function formatTikTokUrl(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return safeExternalUrl(trimmed);
  const handle = trimmed.replace(/^@/, "");
  return handle ? safeExternalUrl(`https://www.tiktok.com/@${handle}`) : null;
}

function TikTokIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
    </svg>
  );
}

export function Footer() {
  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const whatsappUrl = formatWhatsAppUrl(settings?.whatsapp);
  const instagramUrl = formatInstagramUrl(settings?.instagram);
  const tiktokUrl = formatTikTokUrl((settings as { tiktok?: string } | undefined)?.tiktok);
  const hasSocialLinks = Boolean(whatsappUrl || instagramUrl || tiktokUrl);

  return (
    <footer className="bg-primary text-white px-5 pt-16 sm:pt-20 pb-10 mt-0 sm:mt-20 relative overflow-hidden">
      {/* Botanical decorative accent in background */}
      <svg
        className="absolute -top-24 -right-24 w-96 h-96 text-white opacity-10 pointer-events-none"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M100 0C100 0 150 40 180 100C210 160 150 200 100 200C50 200 -10 160 20 100C50 40 100 0 100 0Z" />
      </svg>
      <svg
        className="absolute -bottom-32 -left-32 w-[30rem] h-[30rem] text-primary-deep opacity-30 pointer-events-none"
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <path d="M100 0C100 0 150 40 180 100C210 160 150 200 100 200C50 200 -10 160 20 100C50 40 100 0 100 0Z" />
      </svg>

      <div className="mx-auto max-w-6xl relative z-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4 lg:gap-12">
          <div className="flex flex-col items-start">
            <Link
              to="/"
              className="inline-block mb-5 bg-white p-3 rounded-2xl shadow-lg hover:-translate-y-1 transition-transform"
            >
              <img src={logoUrl} alt="Loleta Store" className="h-16 w-auto object-contain" />
            </Link>
            <p className="text-sm font-medium leading-relaxed text-white/90">
              منتجات مختارة بعناية للعناية بالبشرة والشعر والجسم، لتنعمي بجمال طبيعي وإطلالة صحية كل
              يوم.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold text-white/95 border-b border-white/20 pb-2 inline-block">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm font-medium text-white/85">
              <li>
                <Link
                  to="/about"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> من نحن
                </Link>
              </li>
              <li>
                <Link
                  to="/branches"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> الفروع
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> تواصل معنا
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  hash="policies"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> التوصيل والدفع
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold text-white/95 border-b border-white/20 pb-2 inline-block">
              التسوق والسياسات
            </h3>
            <ul className="space-y-2.5 text-sm font-medium text-white/85">
              <li>
                <Link
                  to="/loleta-products"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> منتجات لوليتا
                </Link>
              </li>
              <li>
                <Link
                  to="/brands"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> العناية والماركات
                </Link>
              </li>
              <li>
                <Link
                  to="/offers"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> العروض الخاصة
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  hash="policies"
                  className="hover:text-white transition-colors flex items-center gap-2 py-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40" /> سياسة الاستبدال
                  والاسترجاع
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-bold text-white/95 border-b border-white/20 pb-2 inline-block">
              تابعونا وتواصلوا معنا
            </h3>
            {hasSocialLinks ? (
              <div className="flex flex-wrap gap-3">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="واتساب"
                    title="تواصل عبر واتساب"
                    className="rounded-full bg-white/15 p-3 text-white hover:bg-white/25 hover:-translate-y-1 transition-all shadow-sm"
                  >
                    <MessageCircle className="size-5" />
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="إنستغرام"
                    title="تابعونا على إنستغرام"
                    className="rounded-full bg-white/15 p-3 text-white hover:bg-white/25 hover:-translate-y-1 transition-all shadow-sm"
                  >
                    <Instagram className="size-5" />
                  </a>
                )}
                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="تيك توك"
                    title="تابعونا على تيك توك"
                    className="rounded-full bg-white/15 p-3 text-white hover:bg-white/25 hover:-translate-y-1 transition-all shadow-sm"
                  >
                    <TikTokIcon className="size-5" />
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-white/80 leading-relaxed">
                للاستفسارات والطلبات، يسعدنا تواصلكم عبر صفحة{" "}
                <Link to="/contact" className="underline font-bold hover:text-white">
                  تواصل معنا
                </Link>
                .
              </p>
            )}
          </div>
        </div>

        <div className="mt-14 border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-medium text-white/80">
          <div className="flex flex-col gap-2 text-center md:text-start">
            <p>
              {settings?.copyright ||
                `© ${new Date().getFullYear()} Loleta Store. جميع الحقوق محفوظة.`}
            </p>
            <p className="text-white/65 text-xs">
              تم التطوير بواسطة{" "}
              <a
                href="https://wa.me/967714191142"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-white hover:text-white/80 transition-colors inline-flex items-center gap-1"
                title="تواصل معنا عبر واتساب"
              >
                شركة تكنيك
                <span
                  dir="ltr"
                  className="inline-block text-[10px] bg-white/10 px-1.5 py-0.5 rounded-full ms-1"
                >
                  +967 714191142
                </span>
              </a>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 items-center text-xs sm:text-sm">
            <Link
              to="/admin/login"
              className="hover:text-white transition-colors flex items-center gap-1 opacity-75 hover:opacity-100 py-1.5"
            >
              دخول الإدارة
            </Link>
            <span className="opacity-40">|</span>
            <Link
              to="/contact"
              hash="policies"
              className="hover:text-white transition-colors py-1.5"
            >
              التوصيل والدفع
            </Link>
            <span className="opacity-40">|</span>
            <Link
              to="/contact"
              hash="policies"
              className="hover:text-white transition-colors py-1.5"
            >
              الاستبدال والاسترجاع
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
