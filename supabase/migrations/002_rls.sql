-- ============================================
-- E-Qosidah — Migration 002: Row Level Security
-- ============================================

-- 1. FUNCTION: check_admin()
-- ============================================

CREATE OR REPLACE FUNCTION check_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT EXISTS (
      SELECT 1 FROM admins
      WHERE email = auth.email()
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. RLS: groups
-- ============================================

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "groups_select_anon"
  ON groups FOR SELECT
  USING (true);

CREATE POLICY "groups_insert_admin"
  ON groups FOR INSERT
  WITH CHECK (check_admin());

CREATE POLICY "groups_update_admin"
  ON groups FOR UPDATE
  USING (check_admin());

CREATE POLICY "groups_delete_admin"
  ON groups FOR DELETE
  USING (check_admin());


-- 3. RLS: songs
-- ============================================

ALTER TABLE songs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "songs_select_anon"
  ON songs FOR SELECT
  USING (true);

CREATE POLICY "songs_insert_admin"
  ON songs FOR INSERT
  WITH CHECK (check_admin());

CREATE POLICY "songs_update_admin"
  ON songs FOR UPDATE
  USING (check_admin());

CREATE POLICY "songs_delete_admin"
  ON songs FOR DELETE
  USING (check_admin());


-- 4. RLS: admins
-- ============================================

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_select_auth"
  ON admins FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "admins_insert_admin"
  ON admins FOR INSERT
  WITH CHECK (check_admin());

CREATE POLICY "admins_delete_admin"
  ON admins FOR DELETE
  USING (check_admin());
