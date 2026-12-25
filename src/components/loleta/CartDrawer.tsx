import { motion, AnimatePresence } from "motion/react";
import { X, Minus, Plus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";

function formatYERPrice(price: string): string {
  const trimmed = (price || "").trim();
  if (!trimmed) return "0 ر.ي";
  if (trimmed.includes("ر.ي")) return trimmed;
  if (trimmed.includes("ريال")) return trimmed.replace(/ريال(\s*يمني)?/g, "ر.ي");
  return `${trimmed} ر.ي`;
}

function getWhatsAppDigits(value?: string): string {
  return formatWhatsAppDigits(value);
}

export function CartDrawer() {
  const { isCartOpen, closeCart, items, updateQuantity, removeFromCart, totalItems, subtotal } =
    useCart();

  const navigate = useNavigate();

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const handleCheckout = () => {
    closeCart();
    navigate({ to: "/checkout" });
  };

  const handleWhatsAppOrder = () => {
    const digits = getWhatsAppDigits(settings?.whatsapp);
    if (!digits) {
      toast.info("يرجى إتمام الطلب عبر صفحة الدفع", { position: "bottom-center" });
      handleCheckout();
      return;
    }

    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name} × ${item.quantity} (${formatYERPrice(item.product.price)})`,
    );
    const message = [
      "مرحباً متجر لوليتا، أرغب بطلب المنتجات التالية:",
      ...lines,
      `المجموع الفرعي: ${subtotal.toLocaleString("en-US")} ر.ي`,
    ].join("\n");

    const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/35 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#FCFAF7] shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 sm:p-6 bg-white border-b border-[#E9DDCE]">
              <div className="flex items-center gap-3 text-primary">
                <ShoppingBag className="size-6" strokeWidth={2} />
                <h2 className="text-xl font-bold">سلة المشتريات</h2>
                {totalItems > 0 && (
                  <span className="bg-primary/10 text-primary text-sm font-bold px-2.5 py-0.5 rounded-full">
                    {totalItems}
                  </span>
                )}
              </div>
              <button
                type="button"
                aria-label="إغلاق السلة"
                onClick={closeCart}
                className="p-2 rounded-full hover:bg-[#F4EEE6] transition-colors active:scale-95"
              >
                <X className="size-6 text-foreground/70" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-80">
                  <div className="w-24 h-24 bg-[#F4EEE6] border border-[#E9DDCE] rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="size-10 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">سلتك ما زالت فارغة</h3>
                  <p className="text-muted-foreground font-medium mb-8 max-w-[220px]">
                    اختاري منتجاتك المفضلة للعناية والجمال وابدئي التسوق الآن
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="bg-primary text-white px-8 py-3 rounded-full font-bold shadow-sm hover:shadow-md hover:bg-primary-deep active:scale-95 transition-all"
                  >
                    ابدئي التسوق
                  </button>
                </div>
              ) : (
                <AnimatePresence>
                  {items.map((item) => {
                    const itemKey = item.product.id || item.product.name;
                    return (
                      <motion.div
                        key={itemKey}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="flex gap-4 bg-white p-4 rounded-2xl border border-[#E9DDCE] shadow-sm relative group"
                      >
                        {/* Image */}
                        <div className="w-20 h-24 shrink-0 rounded-xl overflow-hidden bg-[#F4EEE6] flex items-center justify-center">
                          {item.product.image ? (
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="size-6 text-primary/40" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex flex-col flex-1 justify-between py-0.5 min-w-0">
                          <div>
                            <h4 className="font-bold text-foreground line-clamp-1">
                              {item.product.name}
                            </h4>
                            <p className="text-sm font-bold text-primary mt-1">
                              {formatYERPrice(item.product.price)}
                            </p>
                          </div>

                          {/* Controls */}
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-3 bg-[#FCFAF7] rounded-full border border-[#E9DDCE] px-3 py-1">
                              <button
                                type="button"
                                aria-label="إنقاص الكمية"
                                onClick={() => updateQuantity(itemKey, -1)}
                                className="text-foreground/70 hover:text-primary transition-colors active:scale-90"
                              >
                                <Minus className="size-4" strokeWidth={2.5} />
                              </button>
                              <span className="font-bold text-sm w-4 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="زيادة الكمية"
                                onClick={() => updateQuantity(itemKey, 1)}
                                className="text-foreground/70 hover:text-primary transition-colors active:scale-90"
                              >
                                <Plus className="size-4" strokeWidth={2.5} />
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label="حذف المنتج"
                              onClick={() => removeFromCart(itemKey)}
                              className="p-2 text-foreground/45 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors active:scale-90"
                            >
                              <Trash2 className="size-4" strokeWidth={2} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer / Checkout */}
            {items.length > 0 && (
              <div className="p-5 sm:p-6 bg-white border-t border-[#E9DDCE] shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
                <div className="flex justify-between items-center mb-5">
                  <span className="text-foreground/75 font-bold text-base sm:text-lg">
                    المجموع الفرعي
                  </span>
                  <span className="text-2xl font-bold text-primary">
                    {subtotal.toLocaleString("en-US")}{" "}
                    <span className="text-sm font-bold">ر.ي</span>
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full bg-primary text-white py-3.5 rounded-full font-bold text-base sm:text-lg shadow-md hover:shadow-lg hover:bg-primary-deep active:scale-95 transition-all"
                  >
                    إتمام الطلب
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppOrder}
                    className="w-full bg-[#6E7B44] text-white py-3.5 rounded-full font-bold text-sm sm:text-base shadow-sm hover:bg-[#5A6636] active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="size-5" />
                    اطلبي عبر واتساب
                  </button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full bg-[#F4EEE6] text-foreground/80 py-3 rounded-full font-bold text-sm hover:bg-[#EEF1E3] hover:text-[#5A6636] active:scale-95 transition-all"
                  >
                    متابعة التسوق
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
