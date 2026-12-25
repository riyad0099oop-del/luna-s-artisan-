import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useCart, formatPrice } from "@/context/CartContext";
import { useQuery } from "@tanstack/react-query";
import { settingsService, formatWhatsAppDigits } from "@/services/settingsService";
import { branchService } from "@/services/branchService";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  MapPin,
  Store,
  CheckCircle2,
  Copy,
  ShoppingBag,
  Edit2,
  Wallet,
  User,
  FileText,
  Receipt,
  Navigation,
  MessageCircle,
} from "lucide-react";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

interface CheckoutData {
  customer: {
    name: string;
    phone: string;
  };
  delivery: {
    method: "home_delivery" | "store_pickup" | null;
    address: string;
    latitude: number | null;
    longitude: number | null;
    branchId: string;
  };
  payment: {
    methodId: string;
    methodName: string;
    transferReference: string;
  };
  notes: string;
}

const STEPS = [
  { id: 1, title: "بياناتك" },
  { id: 2, title: "الاستلام" },
  { id: 3, title: "الدفع" },
  { id: 4, title: "المراجعة" },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, totalItems, removeFromCart } = useCart();

  const [step, setStep] = useState(1);
  const [data, setData] = useState<CheckoutData>({
    customer: { name: "", phone: "" },
    delivery: {
      method: null,
      address: "",
      latitude: null,
      longitude: null,
      branchId: "",
    },
    payment: { methodId: "", methodName: "", transferReference: "" },
    notes: "",
  });
  const [isLocating, setIsLocating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const { data: paymentMethods = [], isLoading: isPaymentLoading } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: settingsService.getPaymentMethods,
  });

  const { data: branches = [], isLoading: isBranchesLoading } = useQuery({
    queryKey: ["branches"],
    queryFn: branchService.getAll,
  });

  const visibleBranches = branches.filter((b) => b.isVisible !== false);
  const visiblePaymentMethods = paymentMethods.filter((m) => m.isVisible !== false);
  const currency = settings?.currency || "ر.ي";

  // Redirect if cart is empty (unless order was just submitted)
  useEffect(() => {
    if (items.length === 0 && !isSuccess) {
      navigate({ to: "/" });
    }
  }, [items, isSuccess, navigate]);

  // Auto-select single branch if store_pickup is chosen
  useEffect(() => {
    const onlyBranch = visibleBranches[0];
    if (
      data.delivery.method === "store_pickup" &&
      !data.delivery.branchId &&
      visibleBranches.length === 1 &&
      onlyBranch
    ) {
      updateData("delivery", "branchId", onlyBranch.id);
    }
  }, [data.delivery.method, data.delivery.branchId, visibleBranches]);

  const updateData = (section: keyof CheckoutData, field: string, value: any) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [field]: value,
      },
    }));
  };

  const selectedBranch = visibleBranches.find((b) => b.id === data.delivery.branchId);

  const handleNext = () => {
    if (step === 1) {
      if (!data.customer.name.trim()) {
        toast.error("يرجى إدخال الاسم", { style: { fontFamily: "Tajawal" } });
        return;
      }
      if (!data.customer.phone.trim()) {
        toast.error("يرجى إدخال رقم الهاتف", { style: { fontFamily: "Tajawal" } });
        return;
      }
    }

    if (step === 2) {
      if (!data.delivery.method) {
        toast.error("يرجى اختيار طريقة الاستلام", { style: { fontFamily: "Tajawal" } });
        return;
      }
      if (
        data.delivery.method === "home_delivery" &&
        !data.delivery.address.trim() &&
        (!data.delivery.latitude || !data.delivery.longitude)
      ) {
        toast.error("يرجى كتابة العنوان أو تحديد موقعك للتوصيل", {
          style: { fontFamily: "Tajawal" },
        });
        return;
      }
      if (
        data.delivery.method === "store_pickup" &&
        visibleBranches.length > 0 &&
        !data.delivery.branchId
      ) {
        toast.error("يرجى اختيار الفرع للاستلام", { style: { fontFamily: "Tajawal" } });
        return;
      }
    }

    if (step === 3 && visiblePaymentMethods.length > 0 && !data.payment.methodId) {
      toast.error("يرجى اختيار وسيلة الدفع", { style: { fontFamily: "Tajawal" } });
      return;
    }

    if (step < 4) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleGetLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateData("delivery", "latitude", position.coords.latitude);
          updateData("delivery", "longitude", position.coords.longitude);
          setIsLocating(false);
          toast.success("تم تحديد موقعك بنجاح", {
            style: {
              background: "#F8F4EE",
              color: "#9E3443",
              border: "1px solid #F3E4E2",
              borderRadius: "1rem",
              fontWeight: "bold",
              fontFamily: "Tajawal",
            },
          });
        },
        () => {
          setIsLocating(false);
          toast.error("تعذر تحديد الموقع، يمكنك كتابة العنوان يدوياً", {
            style: { fontFamily: "Tajawal" },
          });
        },
      );
    } else {
      setIsLocating(false);
      toast.error("الموقع غير مدعوم في متصفحك، يرجى كتابة العنوان يدوياً", {
        style: { fontFamily: "Tajawal" },
      });
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("تم نسخ الرقم", {
      style: {
        background: "#F8F4EE",
        color: "#9E3443",
        border: "1px solid #F3E4E2",
        borderRadius: "1rem",
        fontWeight: "bold",
        fontFamily: "Tajawal",
      },
    });
  };

  const buildOrderSummaryText = () => {
    const itemLines = items.map((item, idx) => {
      const sizeStr = item.product.size ? ` (${item.product.size})` : "";
      const unitPrice = formatPrice(item.product.price, currency);
      return `${idx + 1}. ${item.product.name}${sizeStr} — الكمية: ${item.quantity} × ${unitPrice}`;
    });

    const deliveryLines: string[] = [];
    if (data.delivery.method === "home_delivery") {
      deliveryLines.push("طريقة الاستلام: توصيل للمنزل");
      if (data.delivery.address.trim()) {
        deliveryLines.push(`العنوان: ${data.delivery.address.trim()}`);
      }
      if (data.delivery.latitude && data.delivery.longitude) {
        deliveryLines.push(
          `الموقع على الخريطة: https://maps.google.com/?q=${data.delivery.latitude},${data.delivery.longitude}`,
        );
      }
    } else {
      deliveryLines.push("طريقة الاستلام: استلام من المحل");
      if (selectedBranch) {
        deliveryLines.push(
          `الفرع: ${selectedBranch.name}${selectedBranch.city ? ` (${selectedBranch.city})` : ""}`,
        );
      }
    }

    const lines = [
      `طلب جديد من ${settings?.storeName || "متجر لوليتا"}`,
      "",
      "المنتجات:",
      ...itemLines,
      "",
      `عدد القطع: ${totalItems}`,
      `الإجمالي: ${formatPrice(subtotal, currency)}`,
      "",
      "بيانات العميل:",
      `الاسم: ${data.customer.name.trim()}`,
      `الهاتف: ${data.customer.phone.trim()}`,
      "",
      ...deliveryLines,
      "",
      `طريقة الدفع: ${data.payment.methodName || "تحويل / دفع عند التنسيق"}`,
      ...(data.payment.transferReference.trim()
        ? [`رقم الحوالة / المرجع: ${data.payment.transferReference.trim()}`]
        : []),
      ...(data.notes.trim() ? ["", `ملاحظات: ${data.notes.trim()}`] : []),
    ];

    return lines.join("\n");
  };

  const handleConfirmOrder = () => {
    const cleanWhatsapp = formatWhatsAppDigits(settings?.whatsapp);
    if (!cleanWhatsapp) {
      toast.error("تعذر العثور على رقم واتساب المتجر، يرجى المحاولة لاحقاً", {
        style: { fontFamily: "Tajawal" },
      });
      return;
    }

    const summary = buildOrderSummaryText();
    const url = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(summary)}`;
    setWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");

    const keysToRemove = items.map((item) => item.product.id || item.product.name);
    setIsSuccess(true);
    keysToRemove.forEach((key) => removeFromCart(key));
  };

  if (isSuccess) {
    return (
      <div
        className="min-h-screen pt-24 pb-12 px-4 flex flex-col items-center justify-center bg-background"
        dir="rtl"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card p-8 rounded-3xl shadow-soft max-w-md w-full text-center border border-border"
        >
          <div className="w-20 h-20 bg-[#F3E4E2] text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="size-10" />
          </div>
          <h2 className="text-2xl font-bold mb-3">تم إرسال طلبك بنجاح!</h2>
          <p className="text-muted-foreground mb-8">
            تم فتح محادثة واتساب مع تفاصيل طلبك. إذا لم تفتح النافذة تلقائياً يمكنك الضغط على الزر أدناه.
          </p>
          <div className="space-y-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#6E7B44] text-white px-8 py-3 rounded-full font-bold shadow-md hover:bg-[#5A6636] w-full transition-all"
              >
                <MessageCircle className="size-5" />
                فتح محادثة واتساب
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="bg-primary text-white px-8 py-3 rounded-full font-bold shadow-md hover:bg-primary-deep w-full transition-all"
            >
              العودة للرئيسية
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-background" dir="rtl">
      <div className="max-w-2xl mx-auto">
        {/* Stepper */}
        <div className="mb-10 px-2">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 bg-muted rounded-full z-0" />
            <div
              className="absolute top-1/2 -translate-y-1/2 right-0 h-1 bg-primary rounded-full z-0 transition-all duration-500"
              style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
            />
            {STEPS.map((s) => (
              <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                    step >= s.id
                      ? "bg-primary text-white shadow-md"
                      : "bg-white text-muted-foreground border-2 border-muted"
                  }`}
                >
                  {step > s.id ? <CheckCircle2 className="size-5" /> : s.id}
                </div>
                <span
                  className={`text-xs font-bold mt-1 ${step >= s.id ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-soft p-6 md:p-8 border border-border min-h-[400px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex-1"
              >
                <div className="flex items-center gap-3 mb-8 text-primary">
                  <User className="size-6" />
                  <h2 className="text-2xl font-bold">بيانات العميل</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      value={data.customer.name}
                      onChange={(e) => updateData("customer", "name", e.target.value)}
                      placeholder="أدخلي اسمك الكامل"
                      className="w-full bg-[#F8F4EE] border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      value={data.customer.phone}
                      onChange={(e) => updateData("customer", "phone", e.target.value)}
                      placeholder="77X XXX XXX"
                      dir="ltr"
                      className="w-full bg-[#F8F4EE] border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-right"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex-1"
              >
                <div className="flex items-center gap-3 mb-8 text-primary">
                  <MapPin className="size-6" />
                  <h2 className="text-2xl font-bold">طريقة الاستلام</h2>
                </div>

                <div className="space-y-4 mb-8">
                  <p className="font-bold text-foreground mb-4">كيف ترغبين في استلام طلبك؟</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => updateData("delivery", "method", "home_delivery")}
                      className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                        data.delivery.method === "home_delivery"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-white text-muted-foreground hover:bg-black/5"
                      }`}
                    >
                      <MapPin className="size-8 mb-3" />
                      <span className="font-bold">توصيل للمنزل</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateData("delivery", "method", "store_pickup")}
                      className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                        data.delivery.method === "store_pickup"
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-white text-muted-foreground hover:bg-black/5"
                      }`}
                    >
                      <Store className="size-8 mb-3" />
                      <span className="font-bold">استلام من المحل</span>
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {data.delivery.method === "home_delivery" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#F8F4EE] rounded-2xl p-6 border border-border space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-foreground mb-2">
                            المدينة والعنوان التفصيلي
                          </label>
                          <input
                            type="text"
                            value={data.delivery.address}
                            onChange={(e) => updateData("delivery", "address", e.target.value)}
                            placeholder="مثال: صنعاء - شارع حدة - جوار..."
                            className="w-full bg-white border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                        </div>

                        <div>
                          <h3 className="font-bold mb-2 text-sm flex items-center gap-2">
                            <Navigation className="size-4 text-primary" />
                            أو تحديد الموقع الجغرافي (اختياري مع العنوان)
                          </h3>
                          {data.delivery.latitude ? (
                            <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-border">
                              <div className="flex items-center gap-2 text-green-600">
                                <CheckCircle2 className="size-5" />
                                <span className="font-bold text-sm">تم تحديد الموقع بنجاح</span>
                              </div>
                              <button
                                type="button"
                                onClick={handleGetLocation}
                                className="text-sm font-bold text-primary hover:underline"
                              >
                                تحديث الموقع
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={handleGetLocation}
                              disabled={isLocating}
                              className="w-full bg-white border border-border text-foreground py-3 rounded-xl font-bold shadow-sm hover:border-primary/50 transition-all flex items-center justify-center gap-2 text-sm"
                            >
                              {isLocating ? "جاري تحديد الموقع..." : "تحديد موقعي الآن"}
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {data.delivery.method === "store_pickup" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#F8F4EE] rounded-2xl p-6 border border-border">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                          <Store className="size-5 text-primary" />
                          اختاري الفرع للاستلام
                        </h3>
                        {isBranchesLoading ? (
                          <p className="text-sm text-muted-foreground">جاري تحميل الفروع...</p>
                        ) : visibleBranches.length === 0 ? (
                          <p className="text-sm text-muted-foreground">
                            سيتم التنسيق معك عبر واتساب لتحديد موقع الاستلام المناسب.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {visibleBranches.map((branch) => {
                              const selected = data.delivery.branchId === branch.id;
                              return (
                                <button
                                  key={branch.id}
                                  type="button"
                                  onClick={() => updateData("delivery", "branchId", branch.id)}
                                  className={`w-full text-right p-4 rounded-xl border-2 transition-all ${
                                    selected
                                      ? "border-primary bg-white shadow-sm"
                                      : "border-border bg-white/70 hover:bg-white"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-foreground">{branch.name}</span>
                                    {branch.city && (
                                      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                                        {branch.city}
                                      </span>
                                    )}
                                  </div>
                                  {branch.address && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {branch.address}
                                    </p>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-8">
                  <label className="block text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                    <FileText className="size-4" />
                    ملاحظات على الطلب{" "}
                    <span className="text-muted-foreground font-normal">(اختياري)</span>
                  </label>
                  <textarea
                    value={data.notes}
                    onChange={(e) => setData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="أضيفي أي ملاحظة خاصة بطلبك..."
                    rows={3}
                    className="w-full bg-[#F8F4EE] border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                  />
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex-1"
              >
                <div className="flex items-center gap-3 mb-8 text-primary">
                  <Wallet className="size-6" />
                  <h2 className="text-2xl font-bold">الدفع</h2>
                </div>

                {isPaymentLoading ? (
                  <div className="py-10 text-center text-muted-foreground">
                    جاري تحميل وسائل الدفع...
                  </div>
                ) : visiblePaymentMethods.length === 0 ? (
                  <div className="bg-[#F8F4EE] rounded-2xl p-5 border border-border mb-6 text-sm text-muted-foreground">
                    سيتم تأكيد تفاصيل الدفع معك مباشرة عبر واتساب عند إرسال الطلب.
                  </div>
                ) : (
                  <div className="space-y-4 mb-8">
                    {visiblePaymentMethods.map((method) => {
                      const isSelected = data.payment.methodId === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => {
                            setData((prev) => ({
                              ...prev,
                              payment: {
                                ...prev.payment,
                                methodId: method.id,
                                methodName: method.name,
                              },
                            }));
                          }}
                          className={`cursor-pointer rounded-2xl p-5 border-2 transition-all ${
                            isSelected
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border bg-[#F8F4EE] hover:border-primary/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-3">
                              {method.logo ? (
                                <img
                                  src={method.logo}
                                  alt={method.name}
                                  className="w-12 h-12 rounded-xl object-cover border border-border bg-white"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-border bg-white text-primary">
                                  <Wallet className="size-5" />
                                </div>
                              )}
                              <div>
                                <h3 className="font-bold text-lg text-foreground">{method.name}</h3>
                                {method.accountType && (
                                  <p className="text-xs text-muted-foreground">
                                    {method.accountType}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div
                              className={`size-5 rounded-full border-2 flex items-center justify-center ${
                                isSelected ? "border-primary bg-primary" : "border-muted-foreground/40"
                              }`}
                            >
                              {isSelected && <div className="size-2 rounded-full bg-white" />}
                            </div>
                          </div>

                          <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-border">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">رقم الحساب</p>
                              <p className="font-bold" dir="ltr">
                                {method.accountNumber}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopy(method.accountNumber);
                              }}
                              className="flex items-center gap-2 text-sm text-primary font-bold bg-primary/5 px-3 py-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                            >
                              <Copy className="size-4" />
                              نسخ
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                    <Receipt className="size-4" />
                    رقم الحوالة أو الإيداع{" "}
                    <span className="text-muted-foreground font-normal">(اختياري)</span>
                  </label>
                  <input
                    type="text"
                    value={data.payment.transferReference}
                    onChange={(e) => updateData("payment", "transferReference", e.target.value)}
                    placeholder="أدخلي رقم الحوالة أو الإيداع إن وجد"
                    className="w-full bg-[#F8F4EE] border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex-1"
              >
                <div className="flex items-center gap-3 mb-8 text-primary">
                  <CheckCircle2 className="size-6" />
                  <h2 className="text-2xl font-bold">مراجعة الطلب</h2>
                </div>

                <div className="space-y-6">
                  {/* Customer Info */}
                  <div className="bg-[#F8F4EE] rounded-2xl p-5 border border-border relative">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="absolute top-4 left-4 text-primary hover:bg-primary/10 p-2 rounded-full transition-colors flex items-center gap-1 text-sm font-bold"
                    >
                      <Edit2 className="size-4" />
                      تعديل
                    </button>
                    <h3 className="font-bold mb-3 flex items-center gap-2 text-primary">
                      <User className="size-4" /> بيانات العميل
                    </h3>
                    <p className="text-foreground">
                      <span className="text-muted-foreground inline-block w-16">الاسم:</span>{" "}
                      {data.customer.name}
                    </p>
                    <p className="text-foreground mt-1">
                      <span className="text-muted-foreground inline-block w-16">الهاتف:</span>{" "}
                      <span dir="ltr">{data.customer.phone}</span>
                    </p>
                  </div>

                  {/* Delivery Info */}
                  <div className="bg-[#F8F4EE] rounded-2xl p-5 border border-border relative">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="absolute top-4 left-4 text-primary hover:bg-primary/10 p-2 rounded-full transition-colors flex items-center gap-1 text-sm font-bold"
                    >
                      <Edit2 className="size-4" />
                      تعديل
                    </button>
                    <h3 className="font-bold mb-3 flex items-center gap-2 text-primary">
                      <MapPin className="size-4" /> طريقة الاستلام
                    </h3>
                    {data.delivery.method === "home_delivery" ? (
                      <>
                        <p className="text-foreground font-bold">توصيل للمنزل</p>
                        {data.delivery.address && (
                          <p className="text-sm text-foreground mt-1">{data.delivery.address}</p>
                        )}
                        {data.delivery.latitude && (
                          <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                            <CheckCircle2 className="size-4" /> تم تحديد الموقع الجغرافي
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="text-foreground font-bold">استلام من المحل</p>
                        {selectedBranch && (
                          <p className="text-sm text-foreground mt-1">
                            {selectedBranch.name}
                            {selectedBranch.city ? ` — ${selectedBranch.city}` : ""}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Payment & Notes */}
                  <div className="bg-[#F8F4EE] rounded-2xl p-5 border border-border relative">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="absolute top-4 left-4 text-primary hover:bg-primary/10 p-2 rounded-full transition-colors flex items-center gap-1 text-sm font-bold"
                    >
                      <Edit2 className="size-4" />
                      تعديل
                    </button>
                    <h3 className="font-bold mb-3 flex items-center gap-2 text-primary">
                      <Wallet className="size-4" /> بيانات الدفع
                    </h3>
                    {data.payment.methodName && (
                      <p className="text-foreground mb-1">
                        <span className="text-muted-foreground">وسيلة الدفع:</span>{" "}
                        {data.payment.methodName}
                      </p>
                    )}
                    {data.payment.transferReference ? (
                      <p className="text-foreground">
                        <span className="text-muted-foreground">رقم الحوالة:</span>{" "}
                        {data.payment.transferReference}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">لم يتم إدخال رقم حوالة</p>
                    )}

                    {data.notes && (
                      <>
                        <h3 className="font-bold mb-2 mt-4 flex items-center gap-2 text-primary border-t border-border/50 pt-4">
                          <FileText className="size-4" /> ملاحظات الطلب
                        </h3>
                        <p className="text-sm text-foreground bg-white p-3 rounded-xl border border-border">
                          {data.notes}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Cart Items */}
                  <div className="bg-[#F8F4EE] rounded-2xl p-5 border border-border">
                    <h3 className="font-bold mb-4 flex items-center gap-2 text-primary">
                      <ShoppingBag className="size-4" /> تفاصيل المنتجات
                    </h3>
                    <div className="space-y-4">
                      {items.map((item, index) => (
                        <div
                          key={item.product.id || `${item.product.name}-${index}`}
                          className="flex gap-4 bg-white p-3 rounded-xl border border-border"
                        >
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-16 h-16 rounded-lg object-cover bg-[#F4EEE6]"
                          />
                          <div className="flex-1 py-1">
                            <p className="font-bold text-sm line-clamp-1">
                              {item.product.name}
                              {item.product.size ? ` (${item.product.size})` : ""}
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                              {item.quantity} × {formatPrice(item.product.price, currency)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">عدد القطع: {totalItems}</p>
                        <p className="font-bold text-lg mt-1">إجمالي الطلب</p>
                      </div>
                      <p className="text-2xl font-bold text-primary">
                        {formatPrice(subtotal, currency)}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-auto pt-8 flex gap-3">
            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 bg-primary text-white py-4 rounded-full font-bold shadow-md hover:bg-primary-deep transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                {step === 3 ? "مراجعة الطلب" : "التالي"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirmOrder}
                className="flex-1 bg-primary text-white py-4 rounded-full font-bold shadow-md hover:bg-primary-deep transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <MessageCircle className="size-5" />
                تأكيد وإرسال عبر واتساب
              </button>
            )}

            {step > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-6 py-4 rounded-full font-bold bg-[#F8F4EE] text-foreground hover:bg-[#E9DDCE] transition-all active:scale-95"
              >
                رجوع
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
