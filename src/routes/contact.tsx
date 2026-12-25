import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import {
  Mail,
  Phone,
  MessageCircle,
  Instagram,
  Truck,
  RefreshCw,
  Send,
  ExternalLink,
  Music2,
} from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/loleta/Header";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "تواصلي معنا — Loleta Store" },
      {
        name: "description",
        content:
          "يسعدنا أن نكون جزءًا من روتين جمالك. للاستفسارات والطلبات، تواصلي معنا عبر واتساب أو حساباتنا الرسمية.",
      },
    ],
  }),
  component: ContactPage,
});

const DEFAULT_DELIVERY_INFO =
  "نوفر خدمة التوصيل داخل اليمن مع خيارات دفع مرنة تشمل الدفع عند الاستلام أو التحويل البنكي / المحافظ الإلكترونية المعتمدة في المتجر. يتم تأكيد رسوم ووقت التوصيل عبر واتساب حسب المدينة.";

const DEFAULT_RETURN_POLICY =
  "نحرص على رضاكِ التام؛ يمكنكِ طلب استبدال أو استرجاع المنتج خلال 3 أيام من الاستلام في حال وجود تلف أو خطأ في الطلب، بشرط أن يكون المنتج بحالته الأصلية غير مفتوح أو مستخدم.";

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

function normalizeSocialUrl(value: string, base: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) {
    return safeExternalUrl(trimmed) ?? "";
  }
  return safeExternalUrl(`${base}${trimmed.replace(/^@/, "")}`) ?? "";
}

function ContactPage() {
  const [name, setName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const whatsappDigits = formatWhatsAppDigits(settings?.whatsapp);
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "";
  const instagramUrl = settings?.instagram
    ? normalizeSocialUrl(settings.instagram, "https://instagram.com/")
    : "";
  const tiktokUrl = settings?.tiktok
    ? normalizeSocialUrl(settings.tiktok, "https://www.tiktok.com/@")
    : "";

  const deliveryInfo = settings?.deliveryInfo?.trim() || DEFAULT_DELIVERY_INFO;
  const returnPolicy = settings?.returnPolicy?.trim() || DEFAULT_RETURN_POLICY;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast.error("يرجى كتابة الاسم والرسالة", { position: "bottom-center" });
      return;
    }

    if (!whatsappDigits) {
      toast.error("رقم الواتساب غير مهيأ حاليًا في إعدادات المتجر", {
        position: "bottom-center",
      });
      return;
    }

    const lines = [
      "مرحباً لوليتا ستور، لدي رسالة جديدة من الموقع:",
      `الاسم: ${name.trim()}`,
      contactInfo.trim() ? `بيانات التواصل: ${contactInfo.trim()}` : null,
      subject.trim() ? `الموضوع: ${subject.trim()}` : null,
      `الرسالة: ${message.trim()}`,
    ].filter(Boolean);

    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("تم فتح محادثة واتساب لإرسال رسالتكِ", { position: "bottom-center" });
    setName("");
    setContactInfo("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="relative min-h-screen bg-background font-sans pb-24">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-28 sm:pt-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">تواصلي معنا</h1>
          <p className="text-foreground/80 font-medium text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            يسعدنا أن نكون جزءًا من روتين جمالك. للاستفسارات والطلبات، تواصلي معنا عبر واتساب أو
            حساباتنا الرسمية.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10 items-start mb-20">
          {/* Channels Side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-5"
          >
            {/* Primary WhatsApp Card */}
            <div className="rounded-[2rem] bg-[#EEF1E3] border border-[#6E7B44]/20 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="bg-[#6E7B44] p-4 rounded-2xl text-white shrink-0 shadow-sm">
                  <MessageCircle className="size-6" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-foreground">واتساب للطلبات والاستفسارات</h2>
                  <p className="text-sm text-muted-foreground font-medium mt-1" dir="ltr">
                    {settings?.whatsapp ? settings.whatsapp : "تواصلي معنا مباشرة عبر واتساب"}
                  </p>
                </div>
              </div>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6E7B44] px-6 py-3 text-sm font-bold text-white hover:bg-[#5A6636] transition-colors shrink-0"
                >
                  تواصلي الآن
                  <ExternalLink className="size-4" />
                </a>
              )}
            </div>

            {settings?.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-6 flex items-center gap-5 hover:border-primary/40 transition-colors"
              >
                <div className="bg-white p-3.5 rounded-2xl text-primary border border-[#E9DDCE] shrink-0">
                  <Phone className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">رقم الهاتف</h3>
                  <p className="text-muted-foreground font-medium mt-0.5" dir="ltr">
                    {settings.phone}
                  </p>
                </div>
              </a>
            )}

            {settings?.email && (
              <a
                href={`mailto:${settings.email}`}
                className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-6 flex items-center gap-5 hover:border-primary/40 transition-colors"
              >
                <div className="bg-white p-3.5 rounded-2xl text-primary border border-[#E9DDCE] shrink-0">
                  <Mail className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">البريد الإلكتروني</h3>
                  <p className="text-muted-foreground font-medium mt-0.5">{settings.email}</p>
                </div>
              </a>
            )}

            {/* Social Media Accounts */}
            {(instagramUrl || tiktokUrl) && (
              <div className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-6 sm:p-7">
                <h3 className="font-bold text-foreground mb-4">حساباتنا الرسمية</h3>
                <div className="flex flex-wrap gap-3">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#E9DDCE] px-5 py-2.5 text-sm font-bold text-foreground hover:border-primary hover:text-primary transition-colors shadow-sm"
                    >
                      <Instagram className="size-4 text-primary" />
                      إنستغرام
                    </a>
                  )}
                  {tiktokUrl && (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#E9DDCE] px-5 py-2.5 text-sm font-bold text-foreground hover:border-primary hover:text-primary transition-colors shadow-sm"
                    >
                      <Music2 className="size-4 text-primary" />
                      تيك توك
                    </a>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {/* WhatsApp Contact Form Side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-7 sm:p-10 shadow-sm"
          >
            <h2 className="text-2xl font-bold text-foreground mb-2">أرسلي رسالتكِ عبر واتساب</h2>
            <p className="text-sm text-muted-foreground font-medium mb-6">
              اكتبي استفساركِ أو طلبكِ وسيتم تحويله مباشرة إلى محادثة واتساب الرسمية للمتجر.
            </p>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">
                  الاسم <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="الاسم الكريم"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">
                  رقم التواصل أو الإيميل (اختياري)
                </label>
                <input
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="كيف يمكننا التواصل معكِ؟"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">
                  الموضوع (اختياري)
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="استفسار عن منتج / طلب خاص"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-foreground mb-1.5">
                  الرسالة <span className="text-primary">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#E9DDCE] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                  placeholder="اكتبي رسالتكِ هنا..."
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-deep transition-colors mt-2 inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Send className="size-4" />
                إرسال عبر واتساب
              </button>
            </form>
          </motion.div>
        </div>

        {/* Policies Section (#policies) */}
        <section id="policies" className="scroll-mt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8 text-center"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">
              التوصيل والدفع وسياسة المتجر
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              معلومات واضحة لتجربة تسوق مريحة ومطمئنة
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-[#5A6636] border border-[#E9DDCE] shadow-sm">
                  <Truck className="size-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground">معلومات التوصيل والدفع</h3>
              </div>
              <p className="text-sm sm:text-base text-foreground/85 font-medium leading-relaxed whitespace-pre-line">
                {deliveryInfo}
              </p>
            </div>

            <div className="rounded-[2rem] bg-[#F4EEE6] border border-[#E9DDCE] p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-primary border border-[#E9DDCE] shadow-sm">
                  <RefreshCw className="size-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground">سياسة الاستبدال والاسترجاع</h3>
              </div>
              <p className="text-sm sm:text-base text-foreground/85 font-medium leading-relaxed whitespace-pre-line">
                {returnPolicy}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
