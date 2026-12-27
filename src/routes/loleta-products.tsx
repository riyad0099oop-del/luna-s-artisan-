import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Header } from "@/components/loleta/Header";
import { ProductCard, type Product } from "@/components/loleta/ProductCard";
import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";
import { formatPrice } from "@/context/CartContext";
import type { ProductCategory } from "@/types/admin";
import { Search, X, Sparkles, MessageCircle, Leaf } from "lucide-react";

type CategoryTab = "all" | Exclude<ProductCategory, "brands">;

const CATEGORY_TABS: { id: CategoryTab; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "skincare", label: "العناية بالبشرة" },
  { id: "haircare", label: "العناية بالشعر" },
  { id: "bodycare", label: "العناية بالجسم" },
  { id: "natural", label: "المنتجات الطبيعية" },
];

const NATURAL_CHIPS: { label: string; keywords: string[] }[] = [
  { label: "السدر الطبيعي", keywords: ["سدر"] },
  { label: "الحناء الطبيعية", keywords: ["حناء", "حنا"] },
  { label: "عشبة الحتيكة", keywords: ["حتيكة", "الحتيكة"] },
  { label: "دم الغزال", keywords: ["دم الغزال", "الغزال"] },
  { label: "النيلة الزرقاء", keywords: ["نيلة", "النيلة"] },
  { label: "الورس اليمني", keywords: ["ورس", "الورس"] },
  { label: "الصابون المغربي", keywords: ["صابون مغربي", "الصابون المغربي", "مغربي"] },
];

const VALID_CATEGORIES = new Set<string>(CATEGORY_TABS.map((t) => t.id));

interface LoletaProductsSearch {
  category?: string;
  q?: string;
}

export const Route = createFileRoute("/loleta-products")({
  validateSearch: (search: Record<string, unknown>): LoletaProductsSearch => ({
    ...(typeof search["category"] === "string" ? { category: search["category"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "منتجات لوليتا — Loleta Store" },
      {
        name: "description",
        content: "اكتشفي منتجات Loleta الخاصة والمميزة للعناية بالبشرة والشعر والجسم والجمال الطبيعي.",
      },
    ],
  }),
  component: LoletaProducts,
});

function LoletaProducts() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/loleta-products" });
  const [selectedNaturalChip, setSelectedNaturalChip] = useState<string | null>(null);

  const selectedCategory: CategoryTab =
    search.category && VALID_CATEGORIES.has(search.category)
      ? (search.category as CategoryTab)
      : "all";
  const searchQuery = search.q?.trim() || "";

  const { data: dbProducts = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productService.getAll,
  });

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const currency = settings?.currency || "ر.ي";
  const cleanWhatsapp = formatWhatsAppDigits(settings?.whatsapp);

  const updateSearchParams = (updates: { category?: CategoryTab; q?: string }) => {
    const nextCategory = updates.category ?? selectedCategory;
    const nextQ = updates.q !== undefined ? updates.q : search.q;

    navigate({
      search: {
        ...(nextCategory !== "all" ? { category: nextCategory } : {}),
        ...(nextQ && nextQ.trim() ? { q: nextQ } : {}),
      },
      replace: true,
    });
  };

  const handleCategoryChange = (cat: CategoryTab) => {
    if (cat !== "natural") {
      setSelectedNaturalChip(null);
    }
    updateSearchParams({ category: cat });
  };

  const availableProducts = useMemo(
    () => dbProducts.filter((p) => p.isVisible !== false && p.quantity > 0),
    [dbProducts],
  );

  const filteredProducts = useMemo(() => {
    return availableProducts.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }

      if (searchQuery) {
        const qLower = searchQuery.toLowerCase();
        const haystack = [
          p.name,
          p.shortDescription,
          p.fullDescription,
          p.ingredients,
          p.benefits,
          p.suitableFor,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(qLower)) {
          return false;
        }
      }

      if (selectedCategory === "natural" && selectedNaturalChip) {
        const chipConfig = NATURAL_CHIPS.find((c) => c.label === selectedNaturalChip);
        const haystack = [p.name, p.shortDescription, p.fullDescription, p.ingredients]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        const keywords = chipConfig ? chipConfig.keywords : [selectedNaturalChip];
        if (!keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
          return false;
        }
      }

      return true;
    });
  }, [availableProducts, selectedCategory, searchQuery, selectedNaturalChip]);

  const productsToDisplay: Product[] = filteredProducts.map((p) => {
    const oldPrice = p.oldPrice ? formatPrice(p.oldPrice, currency) : undefined;
    const tag = p.offerBadge || (p.isNew ? "جديد" : undefined);
    return {
      id: p.id,
      name: p.name,
      note: p.shortDescription || "",
      price: formatPrice(p.price, currency),
      image: p.mainImage || "",
      ...(oldPrice ? { oldPrice } : {}),
      ...(tag ? { tag } : {}),
      ...(p.size ? { size: p.size } : {}),
    };
  });

  const buildWhatsappInquiryUrl = (herbName: string) => {
    const msg = `مرحباً متجر لوليتا، أود الاستفسار عن توفر "${herbName}" وسعره.`;
    return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cream-aura pb-20" dir="rtl">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pt-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 text-center md:text-start"
        >
          <h1 className="text-3xl font-light tracking-tight md:text-5xl">
            منتجات <span className="text-secondary font-medium">لوليتا</span>
          </h1>
          <p className="mt-4 text-sm font-light leading-relaxed text-muted-foreground md:max-w-xl md:text-base">
            مجموعتنا المختارة من منتجات العناية بالبشرة والشعر والجسم والمنتجات الطبيعية الأصيلة.
          </p>
        </motion.div>

        {/* Search & Category Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              value={search.q || ""}
              onChange={(e) => updateSearchParams({ q: e.target.value })}
              placeholder="ابحثي عن منتج، مكون، أو عناية..."
              className="w-full rounded-2xl bg-[#FCFAF7] border border-[#E9DDCE] pr-11 pl-10 py-3 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all"
            />
            {search.q && (
              <button
                type="button"
                onClick={() => updateSearchParams({ q: "" })}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-[#F4EEE6] hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "bg-[#F4EEE6] text-foreground border border-[#E9DDCE] hover:bg-[#E9DDCE]/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 7 Natural Item Filter Chips */}
          {selectedCategory === "natural" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#F4EEE6]/80 border border-[#E9DDCE] p-4"
            >
              <div className="flex items-center gap-2 mb-3 text-xs sm:text-sm font-bold text-[#5A6636]">
                <Leaf className="size-4" />
                <span>تصفية سريعة للأعشاب والمنتجات الطبيعية:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {NATURAL_CHIPS.map((chip) => {
                  const isActive = selectedNaturalChip === chip.label;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() =>
                        setSelectedNaturalChip(isActive ? null : chip.label)
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                        isActive
                          ? "bg-[#6E7B44] text-white shadow-sm"
                          : "bg-[#FCFAF7] text-foreground border border-[#E9DDCE] hover:border-[#6E7B44]/50"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Products Grid / Loading / Empty State */}
        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground animate-pulse">
            جاري تحميل المنتجات...
          </div>
        ) : productsToDisplay.length === 0 ? (
          <div className="rounded-3xl bg-[#F4EEE6]/70 border border-[#E9DDCE] p-10 text-center max-w-lg mx-auto my-8">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#FCFAF7] text-primary shadow-sm">
              <Sparkles className="size-6" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {selectedNaturalChip
                ? `لا يتوفر حالياً "${selectedNaturalChip}" في المتجر الإلكتروني`
                : "لا توجد منتجات مطابقة حالياً"}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {selectedNaturalChip
                ? "يمكنك الاستفسار مباشرة عبر واتساب لمعرفة موعد توفره أو طلبه."
                : "جربي تغيير التصنيف أو كلمة البحث لعرض المزيد من المنتجات المتوفرة."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {selectedNaturalChip && cleanWhatsapp && (
                <a
                  href={buildWhatsappInquiryUrl(selectedNaturalChip)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6E7B44] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#5A6636] transition-colors"
                >
                  <MessageCircle className="size-4" />
                  استفسري عبر واتساب
                </a>
              )}
              {(selectedCategory !== "all" || searchQuery || selectedNaturalChip) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNaturalChip(null);
                    updateSearchParams({ category: "all", q: "" });
                  }}
                  className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
                >
                  عرض جميع المنتجات
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {productsToDisplay.map((p, i) => (
              <ProductCard key={p.id || p.name} product={p} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
