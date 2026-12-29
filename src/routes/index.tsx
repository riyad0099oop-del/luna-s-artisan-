import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  Heart,
  Sparkles,
  ShieldCheck,
  Leaf,
  Sparkle,
  Tag,
  Droplets,
  Sun,
  Award,
  ShoppingBag,
  Smile,
} from "lucide-react";

import { Header } from "@/components/loleta/Header";
import { SilkReveal } from "@/components/loleta/SilkReveal";
import { ProductCard, type Product } from "@/components/loleta/ProductCard";
import { ReviewsSection } from "@/components/loleta/ReviewsSection";
import { FloatingWhatsApp } from "@/components/loleta/FloatingWhatsApp";
import { productService } from "@/services/productService";
import { brandService } from "@/services/brandService";
import { settingsService } from "@/services/settingsService";
import { formatPrice } from "@/context/CartContext";
import type { AdminProduct } from "@/types/admin";

import logoUrl from "@/assets/loleta-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "لوليتا ستور — Loleta Store | العناية بالبشرة والشعر والجسم" },
      {
        name: "description",
        content:
          "في لوليتا ستور، نؤمن أن جمالك يبدأ من اهتمامك بنفسك. اخترنا لكِ منتجات للعناية بالبشرة والشعر والجسم، تجمع بين الجودة والجمال ولمسات الطبيعة.",
      },
    ],
  }),
  component: HomePage,
});

const ease = [0.22, 1, 0.36, 1] as const;

const STORE_SECTIONS = [
  {
    title: "العناية بالبشرة",
    desc: "روتين متكامل لنضارة وإشراقة بشرتكِ كل يوم.",
    icon: Sparkles,
    to: "/loleta-products" as const,
    search: { category: "skincare" },
    accent: "bg-[#F3E4E2] text-primary",
  },
  {
    title: "العناية بالشعر",
    desc: "تركيبات مغذية لقوة ولمعان وحيوية شعركِ.",
    icon: Droplets,
    to: "/loleta-products" as const,
    search: { category: "haircare" },
    accent: "bg-[#EEF1E3] text-[#5A6636]",
  },
  {
    title: "العناية بالجسم",
    desc: "ترطيب ونعومة وعطور لطيفة تدوم طويلاً.",
    icon: Sun,
    to: "/loleta-products" as const,
    search: { category: "bodycare" },
    accent: "bg-[#F4EEE6] text-primary",
  },
  {
    title: "المنتجات الطبيعية",
    desc: "أسرار العناية التقليدية النقية من قلب الطبيعة.",
    icon: Leaf,
    to: "/loleta-products" as const,
    search: { category: "natural" },
    accent: "bg-[#EEF1E3] text-[#5A6636]",
  },
  {
    title: "العلامات التجارية",
    desc: "تشكيلة منتقاة من أبرز الماركات الموثوقة.",
    icon: Award,
    to: "/brands" as const,
    search: undefined,
    accent: "bg-[#F3E4E2] text-primary",
  },
  {
    title: "العروض والمنتجات الأكثر طلبًا",
    desc: "خصومات مميزة وأكثر اختيارات عميلاتنا طلبًا.",
    icon: Tag,
    to: "/offers" as const,
    search: undefined,
    accent: "bg-[#F4EEE6] text-primary",
  },
];

const CURATED_NATURAL_ITEMS = [
  "السدر الطبيعي",
  "الحناء الطبيعية",
  "عشبة الحتيكة",
  "دم الغزال",
  "النيلة الزرقاء",
  "الورس اليمني",
  "الصابون المغربي",
];

const WHY_LOLETA_FEATURES = [
  {
    icon: Heart,
    title: "منتجات مختارة بعناية",
    desc: "ننتقي لكِ كل منتج بشغف وحرص لنضمن جودة تليق بروتينكِ.",
  },
  {
    icon: Sparkle,
    title: "تنوع في خيارات العناية",
    desc: "حلول متكاملة للبشرة والشعر والجسم والمنتجات الطبيعية.",
  },
  {
    icon: ShieldCheck,
    title: "اهتمام بالتفاصيل والجودة",
    desc: "تفاصيل صغيرة تصنع فرقًا كبيرًا في تجربتكِ اليومية.",
  },
  {
    icon: ShoppingBag,
    title: "تجربة تسوق سهلة ومريحة",
    desc: "تصفح سلس وطلب سريع ومباشر عبر السلة أو واتساب.",
  },
  {
    icon: Smile,
    title: "اهتمام برضا العميلات",
    desc: "سعادتكِ وراحتكِ هي أولويتنا في كل خطوة.",
  },
];

function toCardProduct(p: AdminProduct, currency: string): Product {
  const tag = p.offerBadge || (p.isNew ? "جديد" : p.isBestseller ? "الأكثر طلبًا" : undefined);
  return {
    id: p.id,
    name: p.name,
    note: p.shortDescription || "",
    price: formatPrice(p.price, currency),
    ...(p.oldPrice ? { oldPrice: formatPrice(p.oldPrice, currency) } : {}),
    image: p.mainImage || "",
    ...(tag !== undefined ? { tag } : {}),
    ...(p.size !== undefined ? { size: p.size } : {}),
  };
}

function HomePage() {
  const { data: dbProducts = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productService.getAll,
  });

  const { data: dbBrands = [], isLoading: isBrandsLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: brandService.getAll,
  });

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const currency = settings?.currency || "ر.ي";
  const availableProducts = dbProducts.filter((p) => p.isVisible !== false && p.quantity > 0);

  const featuredProducts: Product[] = availableProducts
    .filter((p) => p.showInFeatured || p.hasOffer || p.isBestseller)
    .slice(0, 4)
    .map((p) => toCardProduct(p, currency));

  const fallbackAvailableProducts: Product[] =
    featuredProducts.length > 0
      ? featuredProducts
      : availableProducts.slice(0, 4).map((p) => toCardProduct(p, currency));

  const naturalProducts: Product[] = availableProducts
    .filter((p) => p.category === "natural")
    .slice(0, 4)
    .map((p) => toCardProduct(p, currency));

  const visibleBrands = dbBrands.filter((b) => b.isVisible !== false).slice(0, 4);

  return (
    <div className="relative min-h-screen overflow-x-hidden font-sans isolate">
      <SilkReveal />
      <Header />
      <FloatingWhatsApp whatsapp={settings?.whatsapp} />

      {/* Hero Section */}
      <section id="hero" className="relative bg-background px-5 pb-20 pt-28 sm:pt-32 md:pt-40">
        <div className="mx-auto max-w-6xl grid items-center gap-10 md:grid-cols-2 md:gap-8">
          {/* Text */}
          <div className="order-2 text-center md:order-1 md:text-start flex flex-col items-center md:items-start z-20">
            <motion.span
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1, ease }}
              className="inline-flex items-center gap-2 rounded-full bg-[#EEF1E3] px-4 py-1.5 text-xs sm:text-sm font-bold text-[#5A6636] mb-5 border border-[#6E7B44]/15"
            >
              <Sparkles className="size-4" />
              لأنكِ تستحقين عناية تليق بكِ
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2, ease }}
              className="text-3xl font-bold tracking-tight sm:text-5xl md:text-6xl text-foreground leading-tight"
            >
              اهتمي بنفسك، فأنتِ تستحقين الأفضل.
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 1.4, ease }}
              className="my-6 flex items-center justify-center gap-4 text-primary/40 w-full md:justify-start"
            >
              <div className="h-[1px] w-16 bg-primary/20" />
              <Heart className="size-5 text-primary/60" strokeWidth={1.5} />
              <div className="h-[1px] w-16 bg-primary/20" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.5, ease }}
              className="max-w-lg text-base sm:text-lg leading-relaxed font-medium text-foreground/80"
            >
              في لوليتا ستور، نؤمن أن جمالك يبدأ من اهتمامك بنفسك. اخترنا لكِ منتجات للعناية
              بالبشرة والشعر والجسم، تجمع بين الجودة والجمال ولمسات الطبيعة.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.65, ease }}
              className="mt-8 flex flex-wrap items-center justify-center md:justify-start gap-3"
            >
              <a
                href="#categories"
                className="inline-flex items-center gap-2.5 rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-primary-deep active:scale-95"
              >
                تسوقي الآن
                <ChevronLeft className="size-5" strokeWidth={2.5} />
              </a>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 rounded-full bg-[#F4EEE6] border border-[#E9DDCE] px-7 py-3.5 text-base font-bold text-foreground hover:border-primary/40 hover:text-primary transition-all"
              >
                العروض والمختارات
              </Link>
            </motion.div>
          </div>

          {/* Logo & Organic Decor */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 1.1, ease }}
            className="order-1 relative flex items-center justify-center md:order-2 h-[340px] sm:h-[420px] md:h-[520px]"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 0.4 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute top-10 right-0 w-72 h-72 sm:w-80 sm:h-80 md:w-[440px] md:h-[440px] bg-secondary rounded-full z-0 translate-x-10 -translate-y-4 pointer-events-none"
            />

            <motion.svg
              initial={{ rotate: -5, opacity: 0 }}
              whileInView={{ rotate: 0, opacity: 0.2 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute top-0 right-0 w-56 h-56 sm:w-64 sm:h-64 text-primary z-0 pointer-events-none"
              viewBox="0 0 200 200"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path
                d="M100,200 Q150,100 180,20 M180,20 Q160,40 140,30 M180,20 Q190,50 170,70"
                strokeLinecap="round"
              />
              <circle cx="180" cy="20" r="3" fill="currentColor" />
              <circle cx="140" cy="30" r="2" fill="currentColor" />
              <circle cx="170" cy="70" r="2" fill="currentColor" />
            </motion.svg>

            <div className="relative z-10 w-56 sm:w-64 md:w-80 rounded-[3rem] bg-white overflow-hidden shadow-2xl border-4 border-white/50 p-4">
              <img src={logoUrl} alt="Loleta Store" className="w-full h-auto object-contain" />
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 0.8 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute -bottom-0 left-0 w-[80%] md:w-[60%] h-24 md:h-32 bg-primary rounded-tr-[100px] z-0 shadow-lg pointer-events-none"
        />
      </section>

      {/* Store Sections (أقسام المتجر - 6 sections) */}
      <section id="categories" className="bg-[#EEF1E3] py-20 md:py-24 relative z-20">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-bold text-[#5A6636] mb-3 border border-white">
              اختيارات جميلة لروتين أكثر عناية
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">أقسام المتجر</h2>
            <p className="text-muted-foreground font-medium max-w-xl mx-auto">
              اكتشفي جمالك بطريقتك وتصفحي أقسامنا المصممة لتلبية كل ما تحتاجينه للعناية اليومية.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-6 lg:grid-cols-3">
            {STORE_SECTIONS.map((sec, idx) => (
              <Link
                key={sec.title}
                to={sec.to}
                search={sec.search as any}
                className="block group h-full"
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: Math.min(idx * 0.06, 0.3), duration: 0.5, ease }}
                  className="h-full rounded-[1.5rem] sm:rounded-[2rem] bg-white p-4 sm:p-7 border border-white shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`inline-flex rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 mb-3 sm:mb-5 border border-[#E9DDCE]/50 ${sec.accent}`}
                    >
                      <sec.icon className="size-5 sm:size-6" strokeWidth={1.75} />
                    </div>
                    <h3 className="text-base leading-snug sm:text-xl font-bold text-foreground mb-1.5 sm:mb-2 group-hover:text-primary transition-colors">
                      {sec.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed">
                      {sec.desc}
                    </p>
                  </div>

                  <div className="mt-4 sm:mt-6 flex items-center gap-1.5 sm:gap-2 text-primary font-bold text-xs sm:text-sm">
                    <span>تصفحي القسم</span>
                    <ChevronLeft
                      className="size-3.5 sm:size-4 transition-transform duration-300 group-hover:-translate-x-1.5"
                      strokeWidth={2.5}
                    />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured & In-Stock Products */}
      <section className="bg-card py-20 md:py-24 relative z-20">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
          >
            <div>
              <span className="text-xs font-bold text-[#5A6636] block mb-2">
                جمالك حكاية، ولوليتا جزء منها
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2">مختارات لوليتا</h2>
              <p className="text-muted-foreground font-medium max-w-md">
                المنتجات المتوفرة والأكثر طلبًا لتجربة عناية استثنائية.
              </p>
            </div>
            <Link
              to="/loleta-products"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary group self-start md:self-auto"
            >
              عرض جميع المنتجات
              <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary group-hover:text-white transition-colors">
                <ChevronLeft className="size-4" strokeWidth={2.5} />
              </div>
            </Link>
          </motion.div>

          {isProductsLoading ? (
            <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-[1.5rem] bg-[#FCFAF7] border border-[#E9DDCE] animate-pulse"
                />
              ))}
            </div>
          ) : fallbackAvailableProducts.length > 0 ? (
            <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {fallbackAvailableProducts.map((p, i) => (
                <ProductCard key={p.id || i} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-[2rem] bg-[#FCFAF7] border border-[#E9DDCE] p-10 text-center">
              <p className="text-foreground font-bold text-lg mb-2">
                نجهز لكِ تشكيلة منتجاتنا الجديدة قريبًا
              </p>
              <p className="text-muted-foreground text-sm font-medium mb-6">
                تواصلي معنا عبر واتساب للاستفسار عن المنتجات المتوفرة حاليًا.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-deep transition-colors"
              >
                تواصلي معنا
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Natural Products Section (جمال الطبيعة بين يديكِ) */}
      <section className="bg-[#FCFAF7] py-20 md:py-24 relative z-20">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[2.5rem] bg-[#EEF1E3]/70 border border-[#6E7B44]/15 p-7 sm:p-10 md:p-12"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#5A6636] mb-3 border border-[#6E7B44]/15">
                  <Leaf className="size-3.5" />
                  عناية تقليدية نقية
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">
                  جمال الطبيعة بين يديكِ
                </h2>
                <p className="text-foreground/80 font-medium max-w-2xl leading-relaxed">
                  اختيارات طبيعية مستوحاة من أسرار العناية التقليدية، بعناية نختارها لكِ لتكون
                  جزءًا من روتين جمالك.
                </p>
              </div>

              <Link
                to="/loleta-products"
                search={{ category: "natural" } as any}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#5A6636] hover:text-primary transition-colors shrink-0 self-start md:self-auto"
              >
                تصفحي المنتجات الطبيعية
                <ChevronLeft className="size-4" strokeWidth={2.5} />
              </Link>
            </div>

            {/* 7 Curated Natural Items */}
            <div className="flex flex-wrap gap-2.5 sm:gap-3 mb-8">
              {CURATED_NATURAL_ITEMS.map((item) => {
                const matched = availableProducts.find(
                  (p) =>
                    p.category === "natural" &&
                    p.name.toLowerCase().includes(item.toLowerCase()),
                );
                if (matched) {
                  return (
                    <Link
                      key={item}
                      to="/products/$productId"
                      params={{ productId: matched.id }}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-bold text-foreground border border-[#E9DDCE] shadow-sm hover:border-primary hover:text-primary transition-all"
                    >
                      <Leaf className="size-3.5 text-[#6E7B44]" />
                      {item}
                    </Link>
                  );
                }
                return (
                  <Link
                    key={item}
                    to="/loleta-products"
                    search={{ category: "natural", q: item } as any}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-bold text-foreground border border-[#E9DDCE] shadow-sm hover:border-primary hover:text-primary transition-all"
                  >
                    <Leaf className="size-3.5 text-[#6E7B44]" />
                    {item}
                  </Link>
                );
              })}
            </div>

            {naturalProducts.length > 0 && (
              <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 pt-2">
                {naturalProducts.map((p, i) => (
                  <ProductCard key={p.id || i} product={p} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Brands Section (جمالك يستحق الاختيار الأفضل) */}
      <section className="bg-[#F3E4E2] py-20 md:py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-px bg-gradient-to-l from-transparent via-white/50 to-transparent" />
        <div className="absolute bottom-0 right-0 w-full h-px bg-gradient-to-l from-transparent via-white/50 to-transparent" />

        <div className="mx-auto max-w-6xl px-5 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 flex flex-col items-center"
          >
            <div className="relative inline-block mb-3">
              <h2 className="text-3xl md:text-4xl font-bold text-primary">
                جمالك يستحق الاختيار الأفضل
              </h2>
              <div className="absolute -bottom-2 right-1/4 w-1/2 h-1 bg-primary/20 rounded-full" />
            </div>
            <p className="text-muted-foreground font-medium max-w-xl leading-relaxed mt-2">
              اكتشفي مجموعة مختارة من منتجات العناية من علامات تجارية متنوعة، لتجدي ما يناسب
              احتياجات بشرتك وشعرك.
            </p>
          </motion.div>

          {isBrandsLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-10 sm:mb-12">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 sm:h-48 rounded-[1.5rem] sm:rounded-[2rem] bg-white/60 border border-white animate-pulse"
                />
              ))}
            </div>
          ) : visibleBrands.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-10 sm:mb-12 text-start">
              {visibleBrands.map((brand, i) => (
                <Link
                  key={brand.id}
                  to="/brands/$brandId"
                  params={{ brandId: brand.slug || brand.id }}
                  className="block h-full"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.98 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    className="group relative h-full bg-white/85 backdrop-blur-sm p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-white shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden min-h-0 sm:min-h-[190px] flex items-stretch sm:items-center"
                  >
                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/20 rounded-[1.5rem] sm:rounded-[2rem] transition-colors duration-300 pointer-events-none" />
                    <div className="flex flex-col items-center text-center sm:items-start sm:text-start z-10 w-full relative">
                      <div className="mb-3 sm:mb-4 flex items-center justify-center sm:justify-start gap-3 w-full">
                        {brand.logo ? (
                          <img
                            src={brand.logo}
                            alt={brand.name}
                            className="h-10 sm:h-12 w-auto max-w-[110px] sm:max-w-[140px] object-contain rounded-xl bg-background px-3 py-1.5 border border-border"
                            loading="lazy"
                          />
                        ) : (
                          <div className="bg-background px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-xl border border-border text-foreground font-bold tracking-wide text-sm sm:text-lg md:text-xl group-hover:text-primary transition-colors shadow-sm inline-block max-w-full break-words">
                            {brand.name}
                          </div>
                        )}
                      </div>
                      {brand.shortDescription && (
                        <p className="text-muted-foreground text-xs sm:text-sm md:text-base font-medium mb-4 sm:mb-5 leading-relaxed max-w-md">
                          {brand.shortDescription}
                        </p>
                      )}
                      <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2 text-primary font-bold text-[11px] min-[360px]:text-xs sm:text-sm md:text-base mt-auto whitespace-nowrap">
                        <span>استكشفي المنتجات</span>
                        <ChevronLeft
                          className="size-3 min-[360px]:size-3.5 sm:size-4 md:size-5 shrink-0 transition-transform duration-300 group-hover:-translate-x-2"
                          strokeWidth={2.5}
                        />
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-[2rem] bg-white/80 border border-white p-8 mb-10 max-w-xl mx-auto">
              <p className="text-foreground font-bold mb-1">العلامات التجارية قيد التحديث</p>
              <p className="text-sm text-muted-foreground font-medium">
                نعمل على إضافة أبرز العلامات التجارية المختارة لعنايتكِ.
              </p>
            </div>
          )}

          <Link
            to="/brands"
            className="inline-flex items-center gap-2 text-sm font-bold bg-primary text-white px-8 py-3.5 rounded-full shadow-sm hover:shadow-md hover:bg-primary-deep transition-all active:scale-95"
          >
            عرض جميع العلامات التجارية
            <ChevronLeft className="size-4" strokeWidth={2.5} />
          </Link>
        </div>
      </section>

      {/* Offers Banner */}
      <section className="bg-background py-20 md:py-24 relative z-20">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-primary px-7 py-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-float"
          >
            <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />

            <div className="relative z-10 text-center md:text-start">
              <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-1.5 rounded-full text-white text-xs sm:text-sm font-bold mb-5 backdrop-blur-md">
                <Tag className="size-4" /> دلّلي نفسك، فأنتِ أولى باهتمامك
              </div>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-white mb-4">
                العروض والمنتجات الأكثر طلبًا
              </h2>
              <p className="text-white/85 font-medium text-base md:text-lg max-w-lg">
                استمتعي بخصومات حصرية على مختارات لوليتا ومنتجات العناية المتوفرة لدينا.
              </p>
            </div>

            <div className="relative z-10 shrink-0">
              <Link
                to="/offers"
                className="inline-flex items-center gap-3 whitespace-nowrap bg-white text-primary px-9 py-4 rounded-full font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                شاهدي العروض
                <ChevronLeft className="size-5" strokeWidth={2.5} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Loleta? (5 exact features) */}
      <section className="bg-card py-20 md:py-24 relative z-20">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-xs font-bold text-[#5A6636] block mb-2">
              تفاصيل صغيرة تصنع فرقًا كبيرًا
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 relative inline-block">
              لماذا لوليتا؟
              <div className="absolute -bottom-3 right-1/4 w-1/2 h-1 bg-primary/20 rounded-full" />
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-5">
            {WHY_LOLETA_FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center flex flex-col items-center group rounded-[2rem] bg-[#FCFAF7] border border-[#E9DDCE] p-6 shadow-sm"
              >
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm border border-[#E9DDCE] group-hover:scale-110 group-hover:bg-primary/5 transition-all duration-300">
                  <feature.icon className="size-7 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <ReviewsSection />

      {/* Final CTA */}
      <section className="py-24 md:py-28 relative overflow-hidden bg-gradient-to-b from-[#EEF1E3] to-[#F3E4E2]">
        <div className="mx-auto max-w-4xl px-5 relative z-10 text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-20 h-20 bg-white/70 rounded-full backdrop-blur-md shadow-sm border border-white flex items-center justify-center mb-7"
          >
            <Sparkles className="size-9 text-primary" strokeWidth={1.5} />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-primary mb-5 leading-tight"
          >
            اكتشفي جمالك بطريقتك
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-base md:text-lg font-medium text-foreground/80 max-w-xl mb-10"
          >
            جمالك حكاية، ولوليتا جزء منها — ابدئي روتينكِ اليوم بمنتجات مختارة بعناية.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            <Link
              to="/loleta-products"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-primary text-white px-8 py-4 rounded-full font-bold shadow-sm hover:shadow-md hover:bg-primary-deep active:scale-95 transition-all"
            >
              تصفحي المنتجات
            </Link>
            <Link
              to="/brands"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-white text-primary px-8 py-4 rounded-full font-bold shadow-sm border border-white hover:shadow-md hover:bg-white/80 active:scale-95 transition-all"
            >
              اكتشفي العلامات التجارية
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
