import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { Menu, ShoppingBag, Search, X } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

import logoUrl from "@/assets/loleta-logo.png";

import { useCart } from "@/context/CartContext";

const LINKS = [
  { label: "الرئيسية", to: "/" },
  { label: "منتجات لوليتا", to: "/loleta-products" },
  { label: "العناية والماركات", to: "/brands" },
  { label: "العروض", to: "/offers" },
  { label: "من نحن", to: "/about" },
  { label: "الفروع", to: "/branches" },
  { label: "تواصل معنا", to: "/contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { openCart, totalItems } = useCart();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setOpen(false);
    if (trimmed) {
      navigate({
        to: "/loleta-products",
        search: { q: trimmed } as Record<string, string>,
      });
    } else {
      navigate({ to: "/loleta-products" });
    }
  };

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-3 sm:px-4 pt-3 sm:pt-4"
    >
      <nav className="bg-[#FCFAF7]/92 backdrop-blur-md shadow-sm border border-[#E9DDCE] mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 md:px-6">
        <Link to="/" className="flex items-center shrink-0">
          <img
            src={logoUrl}
            alt="Loleta Store Logo"
            className="h-11 sm:h-12 w-auto mix-blend-multiply object-contain"
            loading="eager"
          />
        </Link>

        <ul className="hidden items-center gap-5 lg:gap-7 text-sm font-medium md:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="line-underline whitespace-nowrap text-foreground/80 hover:text-primary [&.active]:text-primary [&.active]:font-bold transition-colors"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="بحث"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((v) => !v);
              setOpen(false);
            }}
            className={`organic-pulse flex size-10 items-center justify-center rounded-full transition-colors ${
              searchOpen
                ? "bg-[#EEF1E3] text-[#5A6636]"
                : "text-foreground/75 hover:text-primary"
            }`}
          >
            {searchOpen ? (
              <X className="size-5" strokeWidth={1.6} />
            ) : (
              <Search className="size-5" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label="سلة المشتريات"
            className="organic-pulse relative flex size-10 items-center justify-center rounded-full text-foreground/75 hover:text-primary transition-colors"
          >
            <ShoppingBag className="size-5" strokeWidth={1.5} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -end-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm">
                {totalItems}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label="القائمة"
            aria-expanded={open}
            onClick={() => {
              setOpen((v) => !v);
              setSearchOpen(false);
            }}
            className="organic-pulse flex size-10 items-center justify-center rounded-full text-foreground/75 md:hidden"
          >
            {open ? (
              <X className="size-5" strokeWidth={1.6} />
            ) : (
              <Menu className="size-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {searchOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSearchSubmit}
            className="bg-[#FCFAF7]/95 backdrop-blur-md shadow-md border border-[#E9DDCE] mx-auto mt-2 flex max-w-2xl items-center gap-2 rounded-full p-2"
          >
            <Search className="ms-3 size-4 shrink-0 text-[#6E7B44]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي عن منتج، سيروم، عناية بالبشرة أو الشعر..."
              autoFocus
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-primary px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-primary-deep transition-colors"
            >
              بحث
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#FCFAF7]/95 backdrop-blur-md shadow-md border border-[#E9DDCE] mx-auto mt-2 max-w-6xl space-y-1 rounded-3xl p-3 text-sm md:hidden"
          >
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="organic-pulse block rounded-2xl px-4 py-3 font-medium text-foreground/85 hover:bg-[#F4EEE6] [&.active]:bg-[#EEF1E3] [&.active]:text-[#5A6636] [&.active]:font-bold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
