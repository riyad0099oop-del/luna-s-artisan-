import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useState } from "react";
import { ShoppingBag, MessageCircle, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";
import { toast } from "sonner";

export interface Product {
  id?: string;
  name: string;
  note: string;
  price: string;
  oldPrice?: string;
  image: string;
  tag?: string;
  brand?: string;
  size?: string;
}

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["6deg", "-6deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-6deg", "6deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleCardClick = () => {
    if (product.id) {
      navigate({ to: "/products/$productId", params: { productId: product.id } });
    }
  };

  // Callers format the price with the store currency (see settingsService.currency),
  // so we display it as-is to avoid appending a second currency symbol.
  const displayPrice = (product.price || "").trim();
  const displayOldPrice = (product.oldPrice || "").trim() || undefined;
  const hasValidImage = Boolean(product.image && product.image.trim() && !imgError);

  const handleWhatsAppQuickOrder = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const digits = formatWhatsAppDigits(settings?.whatsapp);
    if (!digits) {
      addToCart(product);
      toast.info("تمت إضافة المنتج للسلة لإتمام الطلب", { position: "bottom-center" });
      return;
    }
    const sizeNote = product.size ? ` (${product.size})` : "";
    const msg = `مرحباً متجر لوليتا، أرغب بطلب المنتج: ${product.name}${sizeNote} — السعر: ${displayPrice}`;
    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1, margin: "40px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        cursor: product.id ? "pointer" : "default",
      }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col justify-between rounded-[1.5rem] bg-[#F4EEE6] p-3 sm:p-4 shadow-sm border border-[#E9DDCE] hover:shadow-float hover:border-[#6E7B44]/40 transition-all duration-300"
    >
      <div>
        <div
          style={{ transform: "translateZ(20px)" }}
          className="relative mb-3 sm:mb-4 aspect-[4/5] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#FCFAF7] border border-[#E9DDCE]/60 isolate"
        >
          {hasValidImage ? (
            <motion.img
              initial={{ opacity: 0.85, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              src={product.image}
              alt={product.name}
              onError={() => setImgError(true)}
              className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F4EEE6] to-[#E9DDCE] p-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#FCFAF7] text-primary shadow-sm">
                <Sparkles className="size-6" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-bold text-[#5A6636]">Loleta Store</span>
            </div>
          )}

          {product.tag && (
            <div className="absolute start-2 sm:start-3 top-2 sm:top-3 rounded-full bg-primary px-2.5 py-1 text-[10px] sm:text-xs font-bold text-white shadow-sm">
              {product.tag}
            </div>
          )}
          {product.brand && (
            <div className="absolute end-2 sm:end-3 top-2 sm:top-3 rounded-full bg-[#FCFAF7]/95 border border-[#E9DDCE] px-2.5 py-1 text-[10px] sm:text-xs font-bold text-foreground shadow-sm backdrop-blur-md">
              {product.brand}
            </div>
          )}
        </div>

        <div className="px-0.5" style={{ transform: "translateZ(15px)" }}>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-foreground line-clamp-1">
              {product.name}
            </h3>
            {product.size && (
              <span className="shrink-0 rounded-full bg-[#EEF1E3] px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#5A6636]">
                {product.size}
              </span>
            )}
          </div>
          {product.note && (
            <p className="mt-1 text-[11px] sm:text-xs font-medium text-muted-foreground line-clamp-2 break-words">
              {product.note}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 px-0.5" style={{ transform: "translateZ(15px)" }}>
        <div className="mb-3 flex items-baseline gap-2 text-xs sm:text-sm font-bold">
          <span className="text-primary text-sm sm:text-base">{displayPrice}</span>
          {displayOldPrice && (
            <span className="text-[10px] sm:text-xs text-muted-foreground/65 line-through decoration-muted-foreground/50">
              {displayOldPrice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(product);
            }}
            title="أضيفي إلى السلة"
            aria-label="أضيفي إلى السلة"
            className="flex h-9 sm:h-10 min-w-0 flex-1 items-center justify-center gap-1 sm:gap-1.5 rounded-xl bg-primary px-2 sm:px-3 text-[11px] sm:text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors active:scale-95"
          >
            <ShoppingBag
              className="hidden size-3.5 shrink-0 min-[400px]:block sm:size-4"
              strokeWidth={2}
            />
            <span className="truncate">
              <span className="min-[430px]:hidden">أضيفي للسلة</span>
              <span className="hidden min-[430px]:inline">أضيفي إلى السلة</span>
            </span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppQuickOrder}
            aria-label="اطلبي عبر واتساب"
            title="اطلبي عبر واتساب"
            className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF1E3] text-[#5A6636] border border-[#6E7B44]/25 hover:bg-[#6E7B44] hover:text-white transition-colors active:scale-95"
          >
            <MessageCircle className="size-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
