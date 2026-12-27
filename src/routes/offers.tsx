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

export const Route = createFileRoute("/offers")({
  component: OffersPage,
});

function OffersPage() {
  const { data: products = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productService.getAll,
  });

  const { data: brands = [] } = useQuery({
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
  const brandNameById = new Map(brands.map((b) => [b.id, b.name]));

  const offerProducts = products.filter(
    (p) => p.isVisible !== false && p.quantity > 0 && (p.hasOffer || p.isBestseller),
  );

  const toCardProduct = (p: (typeof offerProducts)[number]): Product => {
    const oldPrice = p.oldPrice ? formatPrice(p.oldPrice, currency) : undefined;
    const brandName = p.brandId ? brandNameById.get(p.brandId) : undefined;
    return {
      id: p.id,
      name: p.name,
      note: p.shortDescription || "",
      price: formatPrice(p.price, currency),
      image: p.mainImage || "",
      tag: p.offerBadge || (p.isBestseller ? "الأكثر مبيعاً" : "عرض خاص"),
      ...(oldPrice ? { oldPrice } : {}),
      ...(brandName ? { brand: brandName } : {}),
      ...(p.size ? { size: p.size } : {}),
    };
  };

  const loletaOffers = offerProducts.filter((p) => p.type === "loleta").map(toCardProduct);
  const careOffers = offerProducts.filter((p) => p.type === "care").map(toCardProduct);

  return (
    <div className="relative min-h-screen bg-background font-sans pb-20" dir="rtl">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">أحدث العروض</h1>
          <p className="text-muted-foreground font-medium">
            اكتشفي أفضل العروض الحصرية والمنتجات الأكثر طلباً في متجر لوليتا.
          </p>
        </motion.div>

        {isProductsLoading ? (
          <div className="text-center py-20 text-muted-foreground animate-pulse">
            جاري تحميل العروض...
          </div>
        ) : loletaOffers.length === 0 && careOffers.length === 0 ? (
          <div className="rounded-3xl bg-[#F4EEE6]/70 border border-[#E9DDCE] p-10 text-center max-w-lg mx-auto">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#FCFAF7] text-primary shadow-sm">
              <Sparkles className="size-6" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">لا توجد عروض متاحة حالياً</h2>
            <p className="text-sm text-muted-foreground mb-6">
              ترقبي عروضنا الحصرية القادمة، أو تصفحي مجموعتنا الكاملة من المنتجات المتوفرة.
            </p>
            <Link
              to="/loleta-products"
              className="inline-block rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
            >
              تصفح جميع المنتجات
            </Link>
          </div>
        ) : (
          <>
            {loletaOffers.length > 0 && (
              <section className="mb-20">
                <h2 className="text-2xl font-bold mb-8 text-foreground relative inline-block">
                  عروض منتجات لوليتا
                  <div className="absolute -bottom-2 right-0 w-12 h-1 bg-primary rounded-full" />
                </h2>
                <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                  {loletaOffers.map((p, i) => (
                    <ProductCard key={p.id || p.name} product={p} index={i} />
                  ))}
                </div>
              </section>
            )}

            {careOffers.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-8 text-foreground relative inline-block">
                  عروض منتجات العناية
                  <div className="absolute -bottom-2 right-0 w-12 h-1 bg-primary rounded-full" />
                </h2>
                <div className="grid grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                  {careOffers.map((p, i) => (
                    <ProductCard key={p.id || p.name} product={p} index={i} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
