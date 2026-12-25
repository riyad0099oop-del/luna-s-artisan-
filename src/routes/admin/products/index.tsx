import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Edit2, Trash2, Tag, AlertCircle, Check, X, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { productService } from "../../../services/productService";
import { ConfirmDialog } from "../../../components/admin/ConfirmDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/products/")({
  component: ProductsList,
});

function ProductsList() {
  const queryClient = useQueryClient();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: productService.getAll,
  });
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>("");
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [stockDraft, setStockDraft] = useState<string>("");

  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      toast.success("تم حذف المنتج بنجاح");
      setDeleteId(null);
    },
  });

  const quickUpdateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { price?: number; quantity?: number; isVisible?: boolean } }) =>
      productService.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      toast.success("تم تحديث المنتج بنجاح");
      setEditingPriceId(null);
      setEditingStockId(null);
    },
    onError: () => {
      toast.error("حدث خطأ أثناء التحديث");
    },
  });

  const startPriceEdit = (id: string, currentPrice: number) => {
    setEditingPriceId(id);
    setPriceDraft(String(currentPrice));
  };

  const savePriceEdit = (id: string) => {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast.error("الرجاء إدخال سعر صحيح أكبر من صفر");
      return;
    }
    quickUpdateMutation.mutate({ id, updates: { price: parsed } });
  };

  const startStockEdit = (id: string, currentQty: number) => {
    setEditingStockId(id);
    setStockDraft(String(currentQty));
  };

  const saveStockEdit = (id: string) => {
    const parsed = Number(stockDraft);
    if (!Number.isFinite(parsed) || parsed < 0) {
      toast.error("الرجاء إدخال كمية صحيحة");
      return;
    }
    quickUpdateMutation.mutate({ id, updates: { quantity: Math.floor(parsed) } });
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.includes(search) || p.slug.includes(search);
    const matchesType = filterType === "all" || p.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">إدارة المنتجات</h1>
          <p className="text-sm text-muted-foreground mt-1">عرض وتعديل منتجات المتجر</p>
        </div>
        <Link
          to="/admin/products/new"
          className="bg-primary text-white px-4 py-2 rounded-xl font-bold shadow-sm hover:bg-primary-deep transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="size-5" />
          إضافة منتج
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground size-5" />
            <input
              type="text"
              placeholder="ابحث عن منتج..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#F8F4EE] border border-border rounded-xl pr-10 pl-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 text-right"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#F8F4EE] border border-border rounded-xl px-4 py-2 focus:outline-none font-bold text-sm"
          >
            <option value="all">جميع الأنواع</option>
            <option value="loleta">منتجات لوليتا</option>
            <option value="care">منتجات العناية</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#F8F4EE] text-muted-foreground">
              <tr>
                <th className="p-4 font-bold">المنتج</th>
                <th className="p-4 font-bold">النوع</th>
                <th className="p-4 font-bold">السعر</th>
                <th className="p-4 font-bold">المخزون</th>
                <th className="p-4 font-bold">الحالة</th>
                <th className="p-4 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    جاري التحميل...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    لا توجد منتجات مطابقة
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-black/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.mainImage}
                          alt={product.name}
                          className="w-12 h-12 rounded-lg object-cover bg-muted"
                        />
                        <div>
                          <p className="font-bold text-foreground">{product.name}</p>
                          {product.hasOffer && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full mt-1">
                              <Tag className="size-3" /> عرض
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {product.type === "loleta" ? (
                        <span className="text-pink-600 font-bold bg-pink-50 px-2 py-1 rounded-lg text-xs">
                          لوليتا
                        </span>
                      ) : (
                        <span className="text-purple-600 font-bold bg-purple-50 px-2 py-1 rounded-lg text-xs">
                          عناية
                        </span>
                      )}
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
                              if (e.key === "Enter") savePriceEdit(product.id);
                              if (e.key === "Escape") setEditingPriceId(null);
                            }}
                            className="w-24 bg-white border border-primary rounded-lg px-2 py-1 text-left text-sm outline-none"
                            dir="ltr"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => savePriceEdit(product.id)}
                            disabled={quickUpdateMutation.isPending}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="حفظ السعر"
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
                          onClick={() => startPriceEdit(product.id, product.price)}
                          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors group"
                          title="انقر لتعديل السعر سريعاً"
                        >
                          <span>{product.price.toLocaleString()} ر.ي</span>
                          <Edit2 className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      )}
                    </td>
                    <td className="p-4">
                      {editingStockId === product.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={stockDraft}
                            onChange={(e) => setStockDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveStockEdit(product.id);
                              if (e.key === "Escape") setEditingStockId(null);
                            }}
                            className="w-16 bg-white border border-primary rounded-lg px-2 py-1 text-left text-sm outline-none"
                            dir="ltr"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => saveStockEdit(product.id)}
                            disabled={quickUpdateMutation.isPending}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="حفظ الكمية"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStockId(null)}
                            className="p-1 text-muted-foreground hover:bg-muted rounded"
                            title="إلغاء"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startStockEdit(product.id, product.quantity)}
                          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors group"
                          title="انقر لتعديل المخزون سريعاً"
                        >
                          {product.quantity > 0 ? (
                            <span className="font-bold">{product.quantity}</span>
                          ) : (
                            <span className="text-red-500 font-bold flex items-center gap-1 text-xs">
                              <AlertCircle className="size-3" /> نافد
                            </span>
                          )}
                          <Edit2 className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                          product.isVisible
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                        title="انقر لتبديل الظهور"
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
                      <div className="flex items-center gap-2">
                        <Link
                          to="/admin/products/$productId/edit"
                          params={{ productId: product.id }}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors inline-block"
                        >
                          <Edit2 className="size-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteId(product.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="حذف المنتج"
        message="هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
