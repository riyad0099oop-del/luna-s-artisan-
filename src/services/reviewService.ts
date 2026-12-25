import { supabase } from "../lib/supabase";
import type { CustomerReview } from "../types/admin";

const STORAGE_KEY = "loleta_reviews";

function isTableMissingError(error: any): boolean {
  const msg = String(error?.message || error?.details || error?.hint || "").toLowerCase();
  const code = String(error?.code || "");
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    error?.status === 404 ||
    msg.includes("does not exist") ||
    msg.includes("schema cache") ||
    msg.includes("could not find the table")
  );
}

function toReview(row: any): CustomerReview {
  return {
    id: String(row.id),
    customerName: row.customer_name || "",
    rating: Number(row.rating) || 5,
    comment: row.comment || "",
    productName: row.product_name || undefined,
    productImage: row.product_image || undefined,
    createdAt: row.created_at || new Date().toISOString(),
    isVisible: row.is_visible ?? true,
  };
}

function toRow(review: Partial<CustomerReview>): Record<string, any> {
  const row: Record<string, any> = {};
  if (review.customerName !== undefined) row["customer_name"] = review.customerName;
  if (review.rating !== undefined) row["rating"] = review.rating;
  if (review.comment !== undefined) row["comment"] = review.comment;
  if (review.productName !== undefined) row["product_name"] = review.productName || null;
  if (review.productImage !== undefined) row["product_image"] = review.productImage || null;
  if (review.isVisible !== undefined) row["is_visible"] = review.isVisible;
  return row;
}

function readLocalReviews(): CustomerReview[] {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return [];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalReviews(reviews: CustomerReview[]): void {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch (err) {
    console.error("Failed to save reviews to localStorage", err);
  }
}

export const reviewService = {
  getAll: async (): Promise<CustomerReview[]> => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        if (isTableMissingError(error)) {
          return readLocalReviews();
        }
        throw error;
      }

      return (data || []).map(toReview);
    } catch (error) {
      if (isTableMissingError(error)) {
        return readLocalReviews();
      }
      throw error;
    }
  },

  getVisible: async (): Promise<CustomerReview[]> => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("is_visible", true)
        .order("created_at", { ascending: false });

      if (error) {
        if (isTableMissingError(error)) {
          return readLocalReviews().filter((r) => r.isVisible);
        }
        throw error;
      }

      return (data || []).map(toReview);
    } catch (error) {
      if (isTableMissingError(error)) {
        return readLocalReviews().filter((r) => r.isVisible);
      }
      throw error;
    }
  },

  create: async (review: Omit<CustomerReview, "id" | "createdAt">): Promise<CustomerReview> => {
    const row = toRow(review);
    try {
      const { data, error } = await supabase.from("reviews").insert(row).select().single();

      if (error) {
        if (isTableMissingError(error)) {
          const newReview: CustomerReview = {
            ...review,
            id:
              typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            createdAt: new Date().toISOString(),
          };
          const existing = readLocalReviews();
          writeLocalReviews([newReview, ...existing]);
          return newReview;
        }
        throw error;
      }

      return toReview(data);
    } catch (error) {
      if (isTableMissingError(error)) {
        const newReview: CustomerReview = {
          ...review,
          id:
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          createdAt: new Date().toISOString(),
        };
        const existing = readLocalReviews();
        writeLocalReviews([newReview, ...existing]);
        return newReview;
      }
      throw error;
    }
  },

  update: async (
    id: string,
    updates: Partial<CustomerReview>,
  ): Promise<CustomerReview | undefined> => {
    const row = toRow(updates);
    try {
      const { data, error } = await supabase
        .from("reviews")
        .update(row)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        if (isTableMissingError(error)) {
          const existing = readLocalReviews();
          let updatedItem: CustomerReview | undefined;
          const next = existing.map((item) => {
            if (item.id === id) {
              updatedItem = { ...item, ...updates };
              return updatedItem;
            }
            return item;
          });
          writeLocalReviews(next);
          return updatedItem;
        }
        throw error;
      }

      return toReview(data);
    } catch (error) {
      if (isTableMissingError(error)) {
        const existing = readLocalReviews();
        let updatedItem: CustomerReview | undefined;
        const next = existing.map((item) => {
          if (item.id === id) {
            updatedItem = { ...item, ...updates };
            return updatedItem;
          }
          return item;
        });
        writeLocalReviews(next);
        return updatedItem;
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase.from("reviews").delete().eq("id", id);

      if (error) {
        if (isTableMissingError(error)) {
          const existing = readLocalReviews();
          writeLocalReviews(existing.filter((item) => item.id !== id));
          return true;
        }
        throw error;
      }

      return true;
    } catch (error) {
      if (isTableMissingError(error)) {
        const existing = readLocalReviews();
        writeLocalReviews(existing.filter((item) => item.id !== id));
        return true;
      }
      throw error;
    }
  },
};
