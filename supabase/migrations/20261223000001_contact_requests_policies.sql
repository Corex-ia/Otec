-- La política anterior aplicaba a "public": cualquiera podía leer y borrar solicitudes.
-- service_role no necesita política (omite RLS).
DROP POLICY IF EXISTS "Service role full access" ON contact_requests;
DROP POLICY IF EXISTS "Staff can read contact requests" ON contact_requests;
CREATE POLICY "Staff can read contact requests"
  ON contact_requests FOR SELECT TO authenticated
  USING (get_my_role()::text IN ('superadmin','admin','ejecutivo','vendedor'));
