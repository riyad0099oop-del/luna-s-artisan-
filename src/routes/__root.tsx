import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Footer } from "../components/loleta/Footer";

function NotFoundComponent() {
  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-3xl border border-[#E9DDCE] bg-[#F4EEE6] p-8 text-center shadow-sm">
        <h1 className="text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-2xl font-bold text-foreground">الصفحة غير موجودة</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          عذراً، الصفحة التي تبحثين عنها غير متوفرة أو تم نقلها إلى رابط آخر.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-deep"
          >
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-3xl border border-[#E9DDCE] bg-[#F4EEE6] p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-primary">
          تعذّر تحميل هذه الصفحة
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          حدث خطأ غير متوقع أثناء تحميل المحتوى. يمكنكِ المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-deep"
          >
            إعادة المحاولة
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full border border-[#E9DDCE] bg-background px-6 py-2.5 text-sm font-bold text-foreground transition-colors hover:bg-[#EEF1E3]"
          >
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Loleta Store — متجر لوليتا للعناية بالبشرة والشعر والمنتجات الطبيعية" },
      {
        name: "description",
        content:
          "متجر لوليتا (Loleta Store): وجهتكِ المتكاملة للعناية بالبشرة والشعر والجسم، المنتجات الطبيعية المختارة، وأشهر الماركات في اليمن.",
      },
      { property: "og:title", content: "Loleta Store — متجر لوليتا للعناية والجمال" },
      {
        property: "og:description",
        content:
          "منتجات عناية متكاملة بالبشرة والشعر والجسم، منتجات طبيعية، وأشهر الماركات العالمية والمحلية.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Tajawal:wght@300;400;500;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { CartProvider } from "../context/CartContext";
import { CartDrawer } from "../components/loleta/CartDrawer";
import { FloatingParticles } from "../components/loleta/FloatingParticles";
import { Toaster } from "sonner";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const isAdminRoute = router.state.location.pathname.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        {!isAdminRoute && (
          <>
            <FloatingParticles />
            <Footer />
            <CartDrawer />
          </>
        )}
        <Toaster />
      </CartProvider>
    </QueryClientProvider>
  );
}
