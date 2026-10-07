-- Fix infinite recursion in profiles RLS policies
-- The "Admins can view all profiles" policy was querying profiles inside profiles,
-- causing a 500 error. Replace with a security definer function that bypasses RLS.

-- 1. Create a helper function that reads role without triggering RLS
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role::text FROM profiles WHERE id = auth.uid();
$$;

-- 2. Drop the recursive policy
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

-- 3. Recreate it using the safe helper
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (get_my_role() IN ('admin', 'ejecutivo', 'vendedor'));

-- 4. Fix any other policies that do the same recursive sub-select on profiles
-- (companies, courses, modules, lessons, enrollments, etc. use the same pattern)
-- Replace them all with get_my_role() calls

-- companies
DROP POLICY IF EXISTS "Admin and ejecutivo can manage companies" ON companies;
CREATE POLICY "Admin and ejecutivo can manage companies"
  ON companies FOR ALL
  TO authenticated
  USING (get_my_role() IN ('admin', 'ejecutivo', 'vendedor'));

-- courses
DROP POLICY IF EXISTS "Admins can manage courses" ON courses;
CREATE POLICY "Admins can manage courses"
  ON courses FOR ALL
  TO authenticated
  USING (get_my_role() IN ('admin', 'ejecutivo'));
