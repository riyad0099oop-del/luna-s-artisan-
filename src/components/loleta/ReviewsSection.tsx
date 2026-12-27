import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { Star, MessageSquarePlus, X, Upload, Sparkles, Quote, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { reviewService } from "@/services/reviewService";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";
import type { CustomerReview } from "@/types/admin";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);
const MAX_REVIEW_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

function isSafeImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
}

export function ReviewsSection() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [productName, setProductName] = useState("");
  const [productImage, setProductImage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews", "visible"],
    queryFn: reviewService.getVisible,
    staleTime: 1000 * 60 * 2,
  });

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const createMutation = useMutation({
    mutationFn: (payload: Omit<CustomerReview, "id" | "createdAt">) =>
      reviewService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", "visible"] });
      toast.success("شكراً لكِ! تم استلام تقييمكِ بنجاح، وسيظهر بعد المراجعة.", {
        position: "bottom-center",
      });
      resetForm();
      setIsModalOpen(false);
    },
    onError: (error) => {
      console.error("Failed to submit review:", error);
      // شبكة أمان: إن تعذّر الحفظ في قاعدة البيانات، نتيح إرسال التقييم عبر واتساب
      const digits = formatWhatsAppDigits(settings?.whatsapp);
      const trimmedName = customerName.trim();
      const trimmedComment = comment.trim();
      const trimmedProduct = productName.trim();
      const message = [
        "مرحباً متجر لوليتا، أود مشاركة تقييمي:",
        `• الاسم: ${trimmedName}`,
        `• التقييم: ${rating} من 5`,
        ...(trimmedProduct ? [`• المنتج: ${trimmedProduct}`] : []),
        `• الرأي: ${trimmedComment}`,
      ].join("\n");
      toast.error("تعذر إرسال التقييم مباشرةً حالياً.", {
        description: "يمكنك إرسال تقييمك عبر واتساب وسنقوم بإضافته بعد المراجعة.",
        position: "bottom-center",
        action: {
          label: "إرسال عبر واتساب",
          onClick: () =>
            window.open(
              `https://wa.me/${digits}?text=${encodeURIComponent(message)}`,
              "_blank",
              "noopener,noreferrer",
            ),
        },
      });
    },
  });

  const resetForm = () => {
    setCustomerName("");
    setRating(5);
    setHoverRating(null);
    setComment("");
    setProductName("");
    setProductImage("");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split(".").pop()?.toLowerCase() ?? "";
    const mimeType = file.type.toLowerCase();

    if (
      mimeType === "image/svg+xml" ||
      !ALLOWED_IMAGE_TYPES.has(mimeType) ||
      !ALLOWED_IMAGE_EXTENSIONS.has(fileExt)
    ) {
      toast.error("يرجى اختيار صورة بصيغة PNG أو JPG أو WEBP فقط", { position: "bottom-center" });
      return;
    }
    if (file.size > MAX_REVIEW_IMAGE_SIZE_BYTES) {
      toast.error("حجم الصورة يجب أن يكون أقل من 2 ميجابايت", { position: "bottom-center" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && isSafeImageUrl(reader.result)) {
        setProductImage(reader.result);
      } else {
        toast.error("تعذر قراءة الصورة بشكل آمن", { position: "bottom-center" });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) {
      toast.error("يرجى كتابة الاسم والتعليق", { position: "bottom-center" });
      return;
    }
    const trimmedProductName = productName.trim();
    const trimmedProductImage = productImage.trim();
    if (trimmedProductImage && !isSafeImageUrl(trimmedProductImage)) {
      toast.error("رابط الصورة غير صالح. يُسمح فقط بروابط http/https أو صور PNG/JPEG/WEBP", {
        position: "bottom-center",
      });
      return;
    }
    createMutation.mutate({
      customerName: customerName.trim(),
      rating,
      comment: comment.trim(),
      ...(trimmedProductName ? { productName: trimmedProductName } : {}),
      ...(trimmedProductImage ? { productImage: trimmedProductImage } : {}),
      isVisible: false,
    });
  };

  const activeRating = hoverRating ?? rating;

  return (
    <section id="reviews" className="bg-[#FCFAF7] py-20 md:py-24 relative z-20">
      <div className="mx-auto max-w-6xl px-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF1E3] px-3.5 py-1 text-xs font-bold text-[#5A6636] mb-3">
              <Sparkles className="size-3.5" />
              تجارب عميلاتنا
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">
              لأن رأيكِ يصنع الفرق.
            </h2>
            <p className="text-muted-foreground font-medium max-w-lg">
              تجارب حقيقية من عميلات لوليتا ستور — اهتمامنا برضاكِ هو سر تميزنا.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep hover:shadow-md transition-all active:scale-95 self-start md:self-auto"
          >
            <MessageSquarePlus className="size-4" />
            أضيفي تقييمكِ
          </button>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-52 rounded-[2rem] bg-[#F4EEE6]/70 border border-[#E9DDCE] animate-pulse p-6"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[2.5rem] bg-[#F4EEE6] border border-[#E9DDCE] p-10 md:p-14 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-full bg-[#FCFAF7] border border-[#E9DDCE] flex items-center justify-center text-primary mb-5 shadow-sm">
              <Star className="size-7" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2">
              كوني أول من يشارك تجربته
            </h3>
            <p className="text-muted-foreground font-medium max-w-md mb-7 leading-relaxed">
              هل جربتِ أحد منتجات لوليتا ستور؟ شاركينا رأيكِ وصورة تجربتكِ لتستفيد منها الأخريات.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-all active:scale-95"
            >
              <MessageSquarePlus className="size-4" />
              أضيفي تقييمكِ الآن
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, index) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.08, 0.3) }}
                className="relative flex flex-col justify-between rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-1" aria-label={`التقييم ${review.rating} من 5`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`size-4 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-[#D5C9B8]"
                          }`}
                        />
                      ))}
                    </div>
                    <Quote className="size-5 text-primary/25 shrink-0" />
                  </div>

                  <p className="text-foreground/90 font-medium text-sm sm:text-base leading-relaxed mb-5 break-words">
                    «{review.comment}»
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E9DDCE]/80 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-foreground text-sm truncate">
                      {review.customerName}
                    </p>
                    {review.productName && (
                      <p className="text-xs font-medium text-[#5A6636] truncate mt-0.5">
                        المنتج: {review.productName}
                      </p>
                    )}
                  </div>

                  {review.productImage && isSafeImageUrl(review.productImage) && (
                    <img
                      src={review.productImage.trim()}
                      alt={review.productName || review.customerName}
                      className="size-12 rounded-xl object-cover border border-white shadow-sm shrink-0 bg-white"
                      loading="lazy"
                    />
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Add Review Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[2rem] bg-[#FCFAF7] border border-[#E9DDCE] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-primary">أضيفي تقييمكِ</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">
                    شاركينا تجربتكِ مع منتجات لوليتا ستور
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="إغلاق"
                  className="size-9 rounded-full bg-[#F4EEE6] text-foreground flex items-center justify-center hover:bg-[#E9DDCE] transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    تقييمكِ العام
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        aria-label={`${star} نجوم`}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`size-7 ${
                            star <= activeRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-[#D5C9B8]"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-muted-foreground mr-2">
                      ({rating} من 5)
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-1.5">
                    الاسم <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="اكتبي اسمكِ"
                    className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-1.5">
                    اسم المنتج (اختياري)
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="مثال: السدر الطبيعي أو كريم الترطيب"
                    className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-1.5">
                    رأيكِ وتجربتكِ <span className="text-primary">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="اكتبي تفاصيل تجربتكِ مع المنتج..."
                    className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-1.5">
                    صورة المنتج أو التجربة (اختياري)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={productImage.startsWith("data:") ? "" : productImage}
                      onChange={(e) => setProductImage(e.target.value)}
                      placeholder="رابط الصورة (URL) أو ارفعي صورة"
                      className="flex-1 rounded-xl border border-[#E9DDCE] bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EEF1E3] px-4 py-2.5 text-xs font-bold text-[#5A6636] border border-[#6E7B44]/25 hover:bg-[#6E7B44] hover:text-white transition-colors shrink-0"
                    >
                      <Upload className="size-4" />
                      رفع صورة
                    </button>
                  </div>

                  {productImage && isSafeImageUrl(productImage) && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#F4EEE6] p-2.5 border border-[#E9DDCE]">
                      <img
                        src={productImage.trim()}
                        alt="معاينة الصورة"
                        className="size-12 rounded-lg object-cover bg-white border border-white"
                      />
                      <div className="flex-1 min-w-0 text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                        <ImageIcon className="size-4 text-primary shrink-0" />
                        <span className="truncate">تم إرفاق الصورة بنجاح</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProductImage("")}
                        className="text-xs font-bold text-primary hover:underline px-2"
                      >
                        حذف
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="flex-1 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors disabled:opacity-60"
                  >
                    {createMutation.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl bg-[#F4EEE6] px-5 py-3 text-sm font-bold text-foreground hover:bg-[#E9DDCE] transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
