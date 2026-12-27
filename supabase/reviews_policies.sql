-- =============================================================================
-- Loleta Store — سياسات جدول التقييمات (public.reviews)
-- شغّل هذا الملف مرة واحدة من: Supabase Dashboard → SQL Editor → New query
--
-- السبب: إرسال التقييم من الموقع كان يفشل بالخطأ
--   401 / 42501: new row violates row-level security policy for table "reviews"
-- لأن جدول reviews مفعّل عليه RLS ولا توجد سياسة تسمح للزوار بالإدراج.
-- =============================================================================

-- 1) تفعيل RLS (مفعّل مسبقًا، للتأكيد فقط)
alter table public.reviews enable row level security;

-- 2) قيم افتراضية آمنة للعمودين id و created_at
alter table public.reviews alter column id set default gen_random_uuid();
alter table public.reviews alter column created_at set default now();

-- 3) الزوار (anon) يمكنهم قراءة التقييمات المنشورة (المرئية) فقط
drop policy if exists "Public can read visible reviews" on public.reviews;
create policy "Public can read visible reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (is_visible = true);

-- 4) الزوار (anon) يمكنهم إرسال تقييم جديد، لكن فقط بحالة "بانتظار المراجعة"
--    (is_visible = false) مع التحقق من صحة البيانات. لا يمكنهم نشر تقييم مباشرة.
drop policy if exists "Public can submit pending reviews" on public.reviews;
create policy "Public can submit pending reviews"
  on public.reviews
  for insert
  to anon, authenticated
  with check (
    is_visible = false
    and rating between 1 and 5
    and char_length(btrim(customer_name)) between 1 and 80
    and char_length(btrim(comment)) between 1 and 1500
  );

-- 5) مستخدمو لوحة التحكم (authenticated) يمكنهم إدارة التقييمات:
--    مراجعتها، نشرها، تعديلها أو حذفها.
drop policy if exists "Authenticated can manage reviews" on public.reviews;
create policy "Authenticated can manage reviews"
  on public.reviews
  for all
  to authenticated
  using (true)
  with check (true);

-- 6) (اختياري) قيد لضمان أن التقييم بين 1 و 5 في كل الحالات
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'reviews_rating_check'
  ) then
    alter table public.reviews
      add constraint reviews_rating_check check (rating between 1 and 5);
  end if;
end $$;
