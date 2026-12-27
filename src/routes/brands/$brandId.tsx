import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Header } from "@/components/loleta/Header";
import { ProductCard, type Product } from "@/components/loleta/ProductCard";
import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import { brandService } from "@/services/brandService";
import { settingsService } from "@/services/settingsService";
import { formatPrice } from "@/context/CartContext";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/brands/$brandId")({
  component: BrandPage,
});

const ease = [0.22, 1, 0.36, 1] as const;

function BrandPage() {
  const { brandId } = Route.useParams();

  const { data: brand, isLoading: isBrandLoading } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: () => brandService.getBySlugOrId(brandId),
  });

  const { data: allProducts = [], isLoading: isProductsLoading } = useQuery({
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
  const isLoading = isBrandLoading || isProductsLoading;

  if (!isBrandLoading && (!brand || brand.isVisible === false)) {
    return (
      <div className="relative min-h-screen overflow-x-hidden bg-cream-aura pb-20" dir="rtl">
        <Header />
        <main className="mx-auto max-w-2xl px-5 pt-32 md:pt-40 text-center">
          <div className="rounded-3xl bg-[#F4EEE6]/80 border border-[#E9DDCE] p-10">
            <h1 className="text-2xl font-bold text-foreground mb-3">
              العلامة التجارية غير متوفرة حالياً
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              يمكنك تصفح بقية العلامات التجارية المتاحة في المتجر.
            </p>
            <Link
              to="/brands"
              className="inline-block rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
            >
              العودة للشركات
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const brandProducts: Product[] = allProducts
    .filter(
      (p) =>
        p.type === "care" &&
        brand?.id &&
        p.brandId === brand.id &&
        p.isVisible !== false &&
        p.quantity > 0,
    )
    .map((p) => {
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
        ...(brand?.name ? { brand: brand.name } : {}),
        ...(p.size ? { size: p.size } : {}),
      };
    });

  const brandName = brand?.name || brandId.replace(/-/g, " ");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cream-aura pb-20" dir="rtl">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pt-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="mb-12 glass overflow-hidden rounded-4xl p-10 md:p-16 text-center flex flex-col items-center justify-center relative"
        >
          <div className="absolute inset-0 bg-primary/5" />
          {brand?.logo && (
            <img
              src={brand.logo}
              alt={brandName}
              className="relative z-10 h-20 w-auto object-contain mb-4"
            />
          )}
          <h1 className="relative z-10 text-4xl font-normal tracking-wide md:text-6xl">
            {brandName}
          </h1>
          <p className="relative z-10 mt-4 text-sm font-light text-muted-foreground max-w-xl">
            {brand?.shortDescription || `تصفحي أحدث منتجات ${brandName} المتاحة لدينا.`}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground animate-pulse">
            جاري التحميل...
          </div>
        ) : brandProducts.length === 0 ? (
          <div className="rounded-3xl bg-[#F4EEE6]/70 border border-[#E9DDCE] p-10 text-center max-w-lg mx-auto">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#FCFAF7] text-primary shadow-sm">
              <Sparkles className="size-6" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              لا توجد منتجات متاحة لهذه الشركة حالياً
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              سيتم توفير منتجات جديدة قريباً. يمكنك تصفح بقية العلامات التجارية أو منتجات لوليتا.
            </p>
            <Link
              to="/brands"
              className="inline-block rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
            >
              تصفح الشركات الأخرى
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {brandProducts.map((p, i) => (
              <ProductCard key={p.id || p.name} product={p} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
