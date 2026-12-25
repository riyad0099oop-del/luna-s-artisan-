import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, Heart, Leaf, ChevronLeft } from "lucide-react";
import { Header } from "@/components/loleta/Header";
import { settingsService } from "@/services/settingsService";
import logoUrl from "@/assets/loleta-logo.png";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "حكاية لوليتا — Loleta Store" },
      {
        name: "description",
        content:
          "لوليتا ستور مساحة تجمع بين الجمال والعناية والاختيارات المميزة. نؤمن أن العناية بالنفس ليست رفاهية، بل أسلوب حياة.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data: settings } = useQuery({
    queryKey: ["store-settings"],
    queryFn: settingsService.getStoreSettings,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const customAbout = settings?.aboutText?.trim();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans pb-24">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pt-28 sm:pt-32 md:pt-40">
        <div className="grid md:grid-cols-2 gap-10 md:gap-14 items-center mb-16">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="relative flex items-center justify-center"
          >
            <div className="absolute inset-4 bg-[#EEF1E3] rounded-[3rem] translate-x-3 translate-y-3 pointer-events-none" />
            <div className="relative z-10 w-full max-w-md rounded-[3rem] bg-white border border-[#E9DDCE] p-8 sm:p-12 shadow-soft flex flex-col items-center text-center">
              <img
                src={logoUrl}
                alt="Loleta Store"
                className="w-56 sm:w-64 h-auto object-contain mb-6"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E4E2] px-4 py-1.5 text-xs font-bold text-primary">
                <Heart className="size-3.5" />
                جمالك حكاية، ولوليتا جزء منها
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-5"
          >
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#EEF1E3] px-4 py-1.5 text-xs font-bold text-[#5A6636]">
              <Sparkles className="size-3.5" />
              من نحن
            </span>

            <h1 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
              حكاية لوليتا
            </h1>

            <div className="space-y-4 text-base sm:text-lg text-foreground/85 font-medium leading-relaxed">
              <p>لوليتا ستور مساحة تجمع بين الجمال والعناية والاختيارات المميزة.</p>
              <p>
                بدأنا بشغفنا بكل ما يجعل العناية بالنفس تجربة جميلة، لنقدم لكِ منتجات مختارة
                بعناية، تجمع بين المنتجات الطبيعية والعلامات التجارية المميزة.
              </p>
              <p>
                نؤمن أن العناية بالنفس ليست رفاهية، بل أسلوب حياة يبدأ بحبك لذاتك واهتمامك
                بتفاصيلك.
              </p>
            </div>

            {customAbout && (
              <div className="mt-2 rounded-[1.5rem] bg-[#F4EEE6] border border-[#E9DDCE] p-5 text-sm sm:text-base text-foreground/85 font-medium leading-relaxed whitespace-pre-line">
                {customAbout}
              </div>
            )}

            <div className="pt-4 flex flex-wrap gap-3">
              <Link
                to="/loleta-products"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-all"
              >
                تصفحي المنتجات
                <ChevronLeft className="size-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#F4EEE6] border border-[#E9DDCE] px-7 py-3.5 text-sm font-bold text-foreground hover:border-primary/40 hover:text-primary transition-all"
              >
                تواصلي معنا
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid sm:grid-cols-3 gap-6 rounded-[2.5rem] bg-[#F4EEE6] border border-[#E9DDCE] p-8 md:p-10"
        >
          <div className="flex flex-col gap-2">
            <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm mb-1">
              <Leaf className="size-5" />
            </div>
            <h2 className="text-lg font-bold text-foreground">لمسات الطبيعة</h2>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              منتجات طبيعية تقليدية مختارة بعناية لتمنحكِ عناية أصيلة وآمنة.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm mb-1">
              <Sparkles className="size-5" />
            </div>
            <h2 className="text-lg font-bold text-foreground">اختيارات موثوقة</h2>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              علامات تجارية مميزة للبشرة والشعر والجسم تناسب احتياجاتكِ اليومية.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm mb-1">
              <Heart className="size-5" />
            </div>
            <h2 className="text-lg font-bold text-foreground">تفاصيل تصنع الفرق</h2>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              تجربة تسوق مريحة واهتمام مستمر برضا عميلاتنا في كل خطوة.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
