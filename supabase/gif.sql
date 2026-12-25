-- تفعيل رفع الصور المتحركة (GIF) من لوحة الإدارة، ورفع الحد إلى 10 ميجا
-- Supabase ← SQL Editor ← New query ← الصق ← Run (مرة واحدة)
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/gif'] where id = 'media';
