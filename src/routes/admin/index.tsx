import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Package, Building2, MapPin, Tag, Plus, Settings, Edit2, Eye, EyeOff, Check, X, Trash2, Star, MessageSquare } from "lucide-react";
import { productService } from "../../services/productService";
import { brandService } from "../../services/brandService";
import { branchService } from "../../services/branchService";
import { reviewService } from "../../services/reviewService";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  component: DashboardOverview,
});

function DashboardOverview() {
  const queryClient = useQueryClient();
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");

  const { data: products = [], isLoading: pLoading } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: productService.getAll,
  });
  const { data: brands = [], isLoading: bLoading } = useQuery({
    queryKey: ["adminBrands"],
    queryFn: brandService.getAll,
  });
  const { data: branches = [], isLoading: brLoading } = useQuery({
    queryKey: ["adminBranches"],
    queryFn: branchService.getAll,
  });
  const { data: reviews = [], isLoading: rLoading } = useQuery({
    queryKey: ["adminReviews"],
    queryFn: reviewService.getAll,
  });

  const toggleReviewMutation = useMutation({
    mutationFn: ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      reviewService.update(id, { isVisible }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReviews"] });
      queryClient.invalidateQueries({ queryKey: ["reviews", "visible"] });
      toast.success("تم تحديث حالة التقييم");
    },
    onError: () => {
      toast.error("حدث خطأ أثناء تحديث التقييم");
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: (id: string) => reviewService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReviews"] });
      queryClient.invalidateQueries({ queryKey: ["reviews", "visible"] });
      toast.success("تم حذف التقييم");
    },
    onError: () => {
      toast.error("حدث خطأ أثناء حذف التقييم");
    },
  });

  const quickUpdateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { price?: number; isVisible?: boolean } }) =>
      productService.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      toast.success("تم التحديث بنجاح");
      setEditingPriceId(null);
    },
    onError: () => {
      toast.error("حدث خطأ أثناء التحديث");
    },
  });

  const savePrice = (id: string) => {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast.error("الرجاء إدخال سعر صحيح أكبر من صفر");
      return;
    }
    quickUpdateMutation.mutate({ id, updates: { price: parsed } });
  };

  const isLoading = pLoading || bLoading || brLoading;

  const stats = [
    {
      label: "إجمالي المنتجات",
      value: products.length,
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "منتجات لوليتا",
      value: products.filter((p) => p.type === "loleta").length,
      icon: Package,
      color: "text-pink-500",
      bg: "bg-pink-50",
    },
    {
      label: "منتجات العناية",
      value: products.filter((p) => p.type === "care").length,
      icon: Package,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
    {
      label: "منتجات عليها عروض",
      value: products.filter((p) => p.hasOffer).length,
      icon: Tag,
      color: "text-green-500",
      bg: "bg-green-50",
    },
    {
      label: "الشركات",
      value: brands.length,
      icon: Building2,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "الفروع",
      value: branches.length,
      icon: MapPin,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "منتجات نافدة",
      value: products.filter((p) => p.quantity === 0).length,
      icon: Package,
      color: "text-red-500",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">لوحة القيادة</h1>
        <p className="text-muted-foreground mt-2">مرحباً بك في لوحة تحكم متجر لوليتا</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-6 rounded-2xl border border-border shadow-sm flex flex-col items-center text-center"
          >
            <div
              className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-full flex items-center justify-center mb-4`}
            >
              <stat.icon className="size-6" />
            </div>
            {isLoading ? (
              <div className="w-12 h-8 bg-muted animate-pulse rounded mb-1" />
            ) : (
              <h3 className="text-3xl font-bold text-foreground mb-1">{stat.value}</h3>
            )}
            <p className="text-sm font-bold text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
        <h2 className="text-xl font-bold mb-6">إجراءات سريعة</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/admin/products/new"
            className="flex flex-col items-center justify-center p-6 bg-[#F8F4EE] rounded-xl border border-border hover:border-primary/50 transition-colors group text-center"
          >
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
              <Plus className="size-5 text-primary" />
            </div>
            <span className="font-bold text-sm">إضافة منتج</span>
          </Link>
          <Link
            to="/admin/brands"
            className="flex flex-col items-center justify-center p-6 bg-[#F8F4EE] rounded-xl border border-border hover:border-primary/50 transition-colors group text-center"
          >
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
              <Building2 className="size-5 text-primary" />
            </div>
            <span className="font-bold text-sm">إدارة الشركات</span>
          </Link>
          <Link
            to="/admin/settings"
            className="flex flex-col items-center justify-center p-6 bg-[#F8F4EE] rounded-xl border border-border hover:border-primary/50 transition-colors group text-center"
          >
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm group-hover:scale-110 transition-transform">
              <Settings className="size-5 text-primary" />
            </div>
            <span className="font-bold text-sm">تعديل الرئيسية</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">إدارة سريعة للمنتجات والأسعار</h2>
            <p className="text-xs text-muted-foreground mt-1">
              انقر على السعر للتعديل المباشر أو بدّل حالة الظهور بضغطة واحدة
            </p>
          </div>
          <Link
            to="/admin/products"
            className="text-sm font-bold text-primary hover:underline"
          >
            عرض كل المنتجات
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#F8F4EE] text-muted-foreground">
              <tr>
                <th className="p-4 font-bold">المنتج</th>
                <th className="p-4 font-bold">السعر</th>
                <th className="p-4 font-bold">المخزون</th>
                <th className="p-4 font-bold">الحالة</th>
                <th className="p-4 font-bold">تعديل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pLoading ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground">
                    جاري التحميل...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground">
                    لا توجد منتجات بعد
                  </td>
                </tr>
              ) : (
                products.slice(0, 8).map((product) => (
                  <tr key={product.id} className="hover:bg-black/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.mainImage}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-muted"
                        />
                        <span className="font-bold text-foreground">{product.name}</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold">
                      {editingPriceId === product.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") savePrice(product.id);
                              if (e.key === "Escape") setEditingPriceId(null);
                            }}
                            className="w-24 bg-white border border-primary rounded-lg px-2 py-1 text-left text-sm outline-none"
                            dir="ltr"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => savePrice(product.id)}
                            disabled={quickUpdateMutation.isPending}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="حفظ"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPriceId(null)}
                            className="p-1 text-muted-foreground hover:bg-muted rounded"
                            title="إلغاء"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(product.id);
                            setPriceDraft(String(product.price));
                          }}
                          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors group"
                          title="انقر لتعديل السعر"
                        >
                          <span>{product.price.toLocaleString()} ر.ي</span>
                          <Edit2 className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      )}
                    </td>
                    <td className="p-4 font-bold">
                      {product.quantity > 0 ? (
                        product.quantity
                      ) : (
                        <span className="text-red-500 text-xs">نافد</span>
                      )}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() =>
                          quickUpdateMutation.mutate({
                            id: product.id,
                            updates: { isVisible: !product.isVisible },
                          })
                        }
                        disabled={quickUpdateMutation.isPending}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                          product.isVisible
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {product.isVisible ? (
                          <>
                            <Eye className="size-3.5" /> ظاهر
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3.5" /> مخفي
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-4">
                      <Link
                        to="/admin/products/$productId/edit"
                        params={{ productId: product.id }}
                        className="inline-flex items-center gap-1 text-primary hover:bg-primary/10 px-2.5 py-1 rounded-lg font-bold text-xs transition-colors"
                      >
                        <Edit2 className="size-3.5" /> تعديل
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <MessageSquare className="size-4" />
            </div>
            <div>
              <h2 className="text-xl font-bold">مراجعة التقييمات</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                اعتماد التقييمات الجديدة أو إخفاؤها أو حذفها قبل الظهور للعملاء
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F8F4EE] text-foreground">
            {reviews.filter((r) => !r.isVisible).length} بانتظار المراجعة
          </span>
        </div>

        <div className="divide-y divide-border">
          {rLoading ? (
            <div className="p-6 text-center text-sm text-muted-foreground">جاري التحميل...</div>
          ) : reviews.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">لا توجد تقييمات بعد</div>
          ) : (
            reviews.map((review) => (
              <div
                key={review.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/5 transition-colors"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-foreground">{review.customerName}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 text-xs font-bold">
                      <Star className="size-3.5 fill-current" />
                      {review.rating}
                    </span>
                    {review.productName && (
                      <span className="text-xs text-muted-foreground bg-[#F8F4EE] px-2 py-0.5 rounded-full">
                        {review.productName}
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        review.isVisible
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {review.isVisible ? "ظاهر" : "بانتظار الموافقة"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{review.comment}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      toggleReviewMutation.mutate({
                        id: review.id,
                        isVisible: !review.isVisible,
                      })
                    }
                    disabled={toggleReviewMutation.isPending}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      review.isVisible
                        ? "bg-muted text-muted-foreground hover:bg-muted/80"
                        : "bg-green-600 text-white hover:bg-green-700"
                    }`}
                  >
                    {review.isVisible ? (
                      <>
                        <EyeOff className="size-3.5" /> إخفاء
                      </>
                    ) : (
                      <>
                        <Eye className="size-3.5" /> اعتماد ونشر
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReviewMutation.mutate(review.id)}
                    disabled={deleteReviewMutation.isPending}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                    title="حذف التقييم"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
