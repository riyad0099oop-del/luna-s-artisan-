import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Header } from "@/components/loleta/Header";
import { MapPin, Phone, Clock, ExternalLink, Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { branchService } from "@/services/branchService";
import type { AdminBranch } from "@/types/admin";

export const Route = createFileRoute("/branches")({
  component: BranchesPage,
});

function getBranchMapUrl(branch: AdminBranch): string | null {
  if (branch.mapLink?.trim()) {
    return branch.mapLink.trim();
  }
  if (
    typeof branch.latitude === "number" &&
    typeof branch.longitude === "number" &&
    !Number.isNaN(branch.latitude) &&
    !Number.isNaN(branch.longitude)
  ) {
    return `https://www.google.com/maps?q=${branch.latitude},${branch.longitude}`;
  }
  return null;
}

function BranchesPage() {
  const { data: branches = [], isLoading } = useQuery({
    queryKey: ["branches"],
    queryFn: branchService.getAll,
  });

  const visibleBranches = branches.filter((b) => b.isVisible !== false);

  return (
    <div className="relative min-h-screen bg-background font-sans pb-20" dir="rtl">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">فروعنا</h1>
          <p className="text-muted-foreground font-medium">
            نسعد بزيارتكم في أقرب فرع إليكم لتجربة منتجاتنا الفاخرة.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground animate-pulse">
            جاري تحميل الفروع...
          </div>
        ) : visibleBranches.length === 0 ? (
          <div className="rounded-3xl bg-[#F4EEE6]/70 border border-[#E9DDCE] p-10 text-center max-w-lg mx-auto">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#FCFAF7] text-primary shadow-sm">
              <Store className="size-6" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">لا توجد فروع مضافة حالياً</h2>
            <p className="text-sm text-muted-foreground">
              يمكنك الطلب مباشرة عبر المتجر الإلكتروني وسنوصل طلبك إليك بكل عناية.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleBranches.map((branch, i) => {
              const mapUrl = getBranchMapUrl(branch);
              const locationSubtitle = [branch.city, branch.region].filter(Boolean).join(" - ");

              return (
                <motion.div
                  key={branch.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass bg-[#F3E4E2] border-white/50 p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between"
                >
                  <div>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
                    <h2 className="text-2xl font-bold text-foreground mb-1">{branch.name}</h2>
                    {locationSubtitle && (
                      <p className="text-sm font-bold text-primary mb-6">{locationSubtitle}</p>
                    )}

                    <div className="space-y-4 mb-8 mt-4">
                      {branch.address && (
                        <div className="flex items-start gap-3 text-muted-foreground font-medium">
                          <MapPin className="size-5 text-primary shrink-0 mt-0.5" />
                          <span>{branch.address}</span>
                        </div>
                      )}
                      {branch.phone && (
                        <div className="flex items-center gap-3 text-muted-foreground font-medium">
                          <Phone className="size-5 text-primary shrink-0" />
                          <span dir="ltr">{branch.phone}</span>
                        </div>
                      )}
                      {branch.workingHours && (
                        <div className="flex items-center gap-3 text-muted-foreground font-medium">
                          <Clock className="size-5 text-primary shrink-0" />
                          <span>{branch.workingHours}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {mapUrl && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 rounded-xl bg-primary/10 text-primary font-bold hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2"
                    >
                      <span>عرض على الخريطة</span>
                      <ExternalLink className="size-4" />
                    </a>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
