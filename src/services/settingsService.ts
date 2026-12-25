import { supabase } from "../lib/supabase";
import type { AdminStoreSettings, AdminPaymentMethod } from "../types/admin";

const OPTIONAL_SETTINGS_COLUMNS = ["tiktok", "delivery_info", "return_policy"] as const;

export const DEFAULT_WHATSAPP = "967782939488";

export function formatWhatsAppDigits(value?: string): string {
  const raw = (value || "").trim();
  if (!raw) return DEFAULT_WHATSAPP;
  let digits = raw.replace(/[^\d]/g, "");
  if (!digits) return DEFAULT_WHATSAPP;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 9 && digits.startsWith("7")) {
    digits = `967${digits}`;
  } else if (digits.length === 10 && digits.startsWith("07")) {
    digits = `967${digits.slice(1)}`;
  }
  return digits;
}

function isMissingColumnError(error: any): boolean {
  const msg = String(error?.message || error?.details || error?.hint || "").toLowerCase();
  const code = String(error?.code || "");
  return (
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("column") ||
    msg.includes("schema cache")
  );
}

export const settingsService = {
  getStoreSettings: async (): Promise<AdminStoreSettings & { id: string }> => {
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", "global")
      .single();

    if (error) throw error;

    return {
      id: data.id,
      storeName: data.store_name || "",
      logo: data.logo || "",
      favicon: data.favicon || "",
      whatsapp: data.whatsapp || DEFAULT_WHATSAPP,
      phone: data.phone || "",
      email: data.email || "",
      instagram: data.instagram || "",
      tiktok: data.tiktok || "",
      address: data.address || "",
      currency: data.currency || "ر.ي",
      copyright: data.copyright || "",
      aboutText: data.about_text || "",
      homeHeroTitle: data.home_hero_title || "",
      homeHeroSubtitle: data.home_hero_subtitle || "",
      deliveryInfo: data.delivery_info || "",
      returnPolicy: data.return_policy || "",
    };
  },

  updateStoreSettings: async (updates: Partial<AdminStoreSettings>) => {
    const row: Record<string, any> = {};
    if (updates.storeName !== undefined) row["store_name"] = updates.storeName;
    if (updates.logo !== undefined) row["logo"] = updates.logo;
    if (updates.favicon !== undefined) row["favicon"] = updates.favicon;
    if (updates.whatsapp !== undefined) row["whatsapp"] = updates.whatsapp;
    if (updates.phone !== undefined) row["phone"] = updates.phone;
    if (updates.email !== undefined) row["email"] = updates.email;
    if (updates.instagram !== undefined) row["instagram"] = updates.instagram;
    if (updates.tiktok !== undefined) row["tiktok"] = updates.tiktok;
    if (updates.address !== undefined) row["address"] = updates.address;
    if (updates.currency !== undefined) row["currency"] = updates.currency;
    if (updates.copyright !== undefined) row["copyright"] = updates.copyright;
    if (updates.aboutText !== undefined) row["about_text"] = updates.aboutText;
    if (updates.homeHeroTitle !== undefined) row["home_hero_title"] = updates.homeHeroTitle;
    if (updates.homeHeroSubtitle !== undefined) row["home_hero_subtitle"] = updates.homeHeroSubtitle;
    if (updates.deliveryInfo !== undefined) row["delivery_info"] = updates.deliveryInfo;
    if (updates.returnPolicy !== undefined) row["return_policy"] = updates.returnPolicy;

    row["updated_at"] = new Date().toISOString();

    const { data, error } = await supabase
      .from("store_settings")
      .update(row)
      .eq("id", "global")
      .select()
      .single();

    if (error) {
      const hasOptional = OPTIONAL_SETTINGS_COLUMNS.some((col) => col in row);
      if (isMissingColumnError(error) && hasOptional) {
        const fallbackRow = { ...row };
        for (const col of OPTIONAL_SETTINGS_COLUMNS) {
          delete fallbackRow[col];
        }
        const retry = await supabase
          .from("store_settings")
          .update(fallbackRow)
          .eq("id", "global")
          .select()
          .single();
        if (retry.error) throw retry.error;
        return retry.data;
      }
      throw error;
    }
    return data;
  },

  getPaymentMethods: async (): Promise<AdminPaymentMethod[]> => {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      name: row.name,
      logo: row.logo || undefined,
      accountNumber: row.account_number,
      accountType: row.account_type || undefined,
      isVisible: row.is_visible,
    }));
  },

  updatePaymentMethod: async (id: string, updates: Partial<AdminPaymentMethod>) => {
    const row: Record<string, any> = {};
    if (updates.name !== undefined) row["name"] = updates.name;
    if (updates.logo !== undefined) row["logo"] = updates.logo;
    if (updates.accountNumber !== undefined) row["account_number"] = updates.accountNumber;
    if (updates.accountType !== undefined) row["account_type"] = updates.accountType;
    if (updates.isVisible !== undefined) row["is_visible"] = updates.isVisible;

    const { data, error } = await supabase
      .from("payment_methods")
      .update(row)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
