-- ============================================
-- E-Qosidah — Migration 003: Storage buckets & policies
-- (see doc/backend.md §3)
-- ============================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
  ('group-images', 'group-images', true, 2097152, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('song-covers',  'song-covers',  true, 1048576, ARRAY['image/webp', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_select_public" ON storage.objects;
CREATE POLICY "storage_select_public"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('group-images', 'song-covers'));

DROP POLICY IF EXISTS "storage_insert_admin" ON storage.objects;
CREATE POLICY "storage_insert_admin"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('group-images', 'song-covers') AND check_admin());

DROP POLICY IF EXISTS "storage_update_admin" ON storage.objects;
CREATE POLICY "storage_update_admin"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('group-images', 'song-covers') AND check_admin());

DROP POLICY IF EXISTS "storage_delete_admin" ON storage.objects;
CREATE POLICY "storage_delete_admin"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('group-images', 'song-covers') AND check_admin());
