import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import { Header } from "@/components/loleta/Header";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";
import type { AdminProduct } from "@/types/admin";
import { useCart, formatPrice } from "@/context/CartContext";
import {
  ChevronRight,
  Leaf,
  ShieldCheck,
  Plus,
  MessageCircle,
  Sparkles,
  Package,
  Droplets,
  CheckCircle2,
  Truck,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$productId")({
  component: ProductDetailsPage,
});

const ease = [0.22, 1, 0.36, 1] as const;

function ProductDetailsPage() {
  const { productId } = Route.useParams();
  const queryClient = useQueryClient();
  const { addToCart } = useCart();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productService.getById(productId),
    initialData: () =>
      queryClient.getQueryData<AdminProduct[]>(["products"])?.find((p) => p.id === productId),
    initialDataUpdatedAt: () => queryClient.getQueryState(["products"])?.dataUpdatedAt,
    staleTime: 1000 * 60 * 5,
  });

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="relative min-h-screen bg-background pb-20" dir="rtl">
        <Header />
        <main className="mx-auto max-w-6xl px-5 pt-28 md:pt-36">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14 items-start animate-pulse">
            <div className="aspect-square rounded-3xl bg-[#F4EEE6] border border-[#E9DDCE]" />
            <div className="space-y-5 pt-4">
              <div className="h-9 w-2/3 rounded-xl bg-[#F4EEE6]" />
              <div className="h-7 w-1/3 rounded-xl bg-[#F4EEE6]" />
              <div className="h-20 w-full rounded-2xl bg-[#F4EEE6]" />
              <div className="flex gap-3 pt-2">
                <div className="h-12 flex-1 rounded-full bg-[#E9DDCE]" />
                <div className="h-12 flex-1 rounded-full bg-[#EEF1E3]" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product || product.isVisible === false || product.quantity <= 0) {
    return (
      <div className="relative min-h-screen bg-background pb-20" dir="rtl">
        <Header />
        <main className="mx-auto max-w-2xl px-5 pt-32 md:pt-40 text-center">
          <div className="rounded-3xl bg-card border border-border/60 p-10 shadow-soft">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Package className="size-8" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-3 text-foreground">
              {!product ? "عذراً، المنتج غير موجود" : "عذراً، هذا المنتج غير متوفر حالياً"}
            </h1>
            <p className="text-muted-foreground mb-8">
              قد يكون المنتج نفد من المخزون أو تم إخفاؤه مؤقتاً. يمكنك تصفح بقية منتجاتنا المتوفرة.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/loleta-products"
                className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
              >
                تصفح المنتجات المتوفرة
              </Link>
              <Link
                to="/"
                className="rounded-full bg-[#F4EEE6] border border-[#E9DDCE] px-7 py-3 text-sm font-bold text-foreground hover:bg-[#E9DDCE] transition-colors"
              >
                العودة للرئيسية
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set([product.mainImage, ...(product.additionalImages || [])].filter((img) => Boolean(img?.trim()))),
  );
  const activeImage = galleryImages[selectedImageIndex] || galleryImages[0] || "";

  const currency = settings?.currency || "ر.ي";
  const priceFormatted = formatPrice(product.price, currency);
  const oldPriceFormatted = product.oldPrice ? formatPrice(product.oldPrice, currency) : undefined;

  const tagValue = product.offerBadge || (product.isNew ? "جديد" : undefined);
  const cartProduct = {
    id: product.id,
    name: product.name,
    note: product.shortDescription || "",
    price: priceFormatted,
    image: product.mainImage,
    ...(oldPriceFormatted ? { oldPrice: oldPriceFormatted } : {}),
    ...(tagValue ? { tag: tagValue } : {}),
    ...(product.size ? { size: product.size } : {}),
  };

  const handleWhatsAppOrder = () => {
    const cleanWhatsapp = formatWhatsAppDigits(settings?.whatsapp);
    if (!cleanWhatsapp) {
      addToCart(cartProduct);
      toast.info("تمت إضافة المنتج للسلة لإتمام الطلب", { position: "bottom-center" });
      return;
    }

    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const lines = [
      "مرحباً متجر لوليتا، أرغب بطلب المنتج التالي:",
      `• المنتج: ${product.name}`,
      ...(product.size ? [`• الحجم / السعة: ${product.size}`] : []),
      `• السعر: ${priceFormatted}`,
      ...(pageUrl ? [`• رابط المنتج: ${pageUrl}`] : []),
    ];

    window.open(
      `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const deliverySummary =
    settings?.deliveryInfo?.trim() || "توصيل سريع وموثوق لجميع المحافظات والمدن المتاحة.";
  const returnSummary =
    settings?.returnPolicy?.trim() ||
    "إمكانية الاستبدال أو الاسترجاع في حال وجود خلل أو عدم تطابق المواصفات، مع تغليف آمن يحفظ جودة المنتج.";

  return (
    <div className="relative min-h-screen bg-background pb-20 font-sans" dir="rtl">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pt-32 md:pt-40">
        {/* Breadcrumbs */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center text-sm text-muted-foreground mb-8"
        >
          <Link to="/" className="hover:text-primary transition-colors">
            الرئيسية
          </Link>
          <ChevronRight className="size-4 mx-2 rotate-180" />
          <Link to="/loleta-products" className="hover:text-primary transition-colors">
            المنتجات
          </Link>
          <ChevronRight className="size-4 mx-2 rotate-180" />
          <span className="text-foreground font-medium truncate">{product.name}</span>
        </motion.nav>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Image Gallery Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease }}
            className="space-y-4"
          >
            <div className="relative rounded-3xl overflow-hidden bg-card border border-border/50 shadow-soft group aspect-square">
              <div className="absolute inset-0 bg-primary/5 mix-blend-multiply pointer-events-none" />
              {activeImage && !imgError ? (
                <motion.img
                  key={activeImage}
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  src={activeImage}
                  alt={product.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F4EEE6] to-[#E9DDCE] p-6 text-center">
                  <Sparkles className="size-10 text-primary" />
                  <span className="text-sm font-bold text-[#5A6636]">Loleta Store</span>
                </div>
              )}

              {product.offerBadge && (
                <div className="absolute top-4 right-4 bg-primary text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                  {product.offerBadge}
                </div>
              )}
              {product.isNew && !product.offerBadge && (
                <div className="absolute top-4 right-4 bg-white text-primary px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                  جديد
                </div>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedImageIndex(idx);
                      setImgError(false);
                    }}
                    className={`relative size-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                      selectedImageIndex === idx
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border/60 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} - ${idx + 1}`}
                      className="size-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Details Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            className="flex flex-col"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {product.size && (
                <span className="rounded-full bg-[#EEF1E3] px-3.5 py-1 text-xs font-bold text-[#5A6636] border border-[#6E7B44]/20">
                  الحجم / السعة: {product.size}
                </span>
              )}
              {product.suitableFor && (
                <span className="rounded-full bg-[#F4EEE6] px-3.5 py-1 text-xs font-bold text-foreground border border-[#E9DDCE]">
                  مناسب لـ: {product.suitableFor}
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-3 leading-tight">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="text-lg text-muted-foreground mb-6 font-medium leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-3xl font-bold text-primary">{priceFormatted}</span>
              {oldPriceFormatted && (
                <span className="text-xl text-muted-foreground/60 line-through decoration-muted-foreground/40">
                  {oldPriceFormatted}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <button
                type="button"
                onClick={() => addToCart(cartProduct)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-lg font-bold text-white shadow-lg hover:bg-primary-deep transition-all active:scale-95"
              >
                <Plus className="size-5" strokeWidth={2.5} />
                أضيفي إلى السلة
              </button>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#EEF1E3] text-[#5A6636] border border-[#6E7B44]/30 px-6 py-4 text-lg font-bold shadow-sm hover:bg-[#6E7B44] hover:text-white transition-all active:scale-95"
              >
                <MessageCircle className="size-5" strokeWidth={2.2} />
                اطلبي عبر واتساب
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="flex items-center gap-3 bg-card p-4 rounded-2xl shadow-sm border border-border/50">
                <Leaf className="size-6 text-secondary shrink-0" />
                <span className="text-sm font-bold">مكونات طبيعية آمنة</span>
              </div>
              <div className="flex items-center gap-3 bg-card p-4 rounded-2xl shadow-sm border border-border/50">
                <ShieldCheck className="size-6 text-primary shrink-0" />
                <span className="text-sm font-bold">جودة مضمونة</span>
              </div>
            </div>

            {/* Structured Product Information */}
            <Accordion
              type="multiple"
              defaultValue={["description", "benefits", "ingredients", "usage"]}
              className="w-full"
            >
              {product.fullDescription && (
                <AccordionItem value="description">
                  <AccordionTrigger className="text-lg font-bold text-foreground">
                    الوصف الكامل للمنتج
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base whitespace-pre-line">
                    {product.fullDescription}
                  </AccordionContent>
                </AccordionItem>
              )}

              {product.ingredients && (
                <AccordionItem value="ingredients">
                  <AccordionTrigger className="text-lg font-bold text-foreground">
                    <span className="flex items-center gap-2">
                      <Droplets className="size-4 text-secondary" />
                      المكونات
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base whitespace-pre-line">
                    {product.ingredients}
                  </AccordionContent>
                </AccordionItem>
              )}

              {product.benefits && (
                <AccordionItem value="benefits">
                  <AccordionTrigger className="text-lg font-bold text-foreground">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-primary" />
                      الفوائد المثبتة والمناسبة
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base whitespace-pre-line">
                    {product.benefits}
                  </AccordionContent>
                </AccordionItem>
              )}

              {product.usageMethod && (
                <AccordionItem value="usage">
                  <AccordionTrigger className="text-lg font-bold text-foreground">
                    طريقة الاستخدام
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base whitespace-pre-line">
                    {product.usageMethod}
                  </AccordionContent>
                </AccordionItem>
              )}

              {product.suitableFor && (
                <AccordionItem value="suitableFor">
                  <AccordionTrigger className="text-lg font-bold text-foreground">
                    نوع البشرة أو الشعر المناسب
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                    {product.suitableFor}
                  </AccordionContent>
                </AccordionItem>
              )}

              <AccordionItem value="shipping">
                <AccordionTrigger className="text-lg font-bold text-foreground">
                  <span className="flex items-center gap-2">
                    <Truck className="size-4 text-primary" />
                    سياسة التوصيل والاسترجاع
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                  <ul className="list-disc list-inside space-y-2">
                    <li>{deliverySummary}</li>
                    <li>{returnSummary}</li>
                    <li>منتجاتنا مغلفة بعناية لتصلك بأبهى حُلة.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
