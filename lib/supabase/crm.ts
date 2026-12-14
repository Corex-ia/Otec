import { supabase } from './client';

export interface Deal {
  id: string;
  title: string;
  description: string | null;
  company_id: string | null;
  value: number;
  status: string;
  assigned_to: string | null;
  expected_close_date: string | null;
  closed_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  rut: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  region: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  created_by: string | null;
  deal_id: string | null;
  company_id: string | null;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function getDeals(limitCount = 5): Promise<Deal[]> {
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limitCount);
  if (error) throw error;
  return data ?? [];
}

export async function getDealsCount(): Promise<number> {
  const { count, error } = await supabase
    .from('deals')
    .select('*', { count: 'exact', head: true })
    .neq('status', 'cerrado');
  if (error) throw error;
  return count ?? 0;
}

export async function getCompanies(limitCount = 5): Promise<Company[]> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limitCount);
  if (error) throw error;
  return data ?? [];
}

export async function getPendingTasks(limitCount = 5): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('completed', false)
    .limit(limitCount);
  if (error) throw error;
  return data ?? [];
}

export async function getClosedDealsRevenue(): Promise<number> {
  const { data, error } = await supabase
    .from('deals')
    .select('value')
    .eq('status', 'cerrado');
  if (error) throw error;
  return (data ?? []).reduce((sum, d) => sum + Number(d.value ?? 0), 0);
}

export async function getAllDeals(): Promise<Deal[]> {
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAllCompanies(): Promise<Company[]> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function getAllTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createDeal(deal: Omit<Deal, 'id' | 'created_at' | 'updated_at'>): Promise<Deal> {
  const { data, error } = await supabase.from('deals').insert(deal).select().single();
  if (error) throw error;
  return data;
}

export async function updateDeal(id: string, updates: Partial<Omit<Deal, 'id'>>): Promise<void> {
  const { error } = await supabase
    .from('deals')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function createCompany(company: Omit<Company, 'id' | 'created_at' | 'updated_at'>): Promise<Company> {
  const { data, error } = await supabase.from('companies').insert(company).select().single();
  if (error) throw error;
  return data;
}

export async function createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task> {
  const { data, error } = await supabase.from('tasks').insert(task).select().single();
  if (error) throw error;
  return data;
}

export async function completeTask(id: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update({ completed: true, completed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

// ─── Enrollment helpers ───────────────────────────────────────────────────────

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

export interface CourseOption {
  id: string;
  title: string;
  slug: string;
}

/** Returns students (profiles) belonging to a company */
export async function getStudentsByCompany(companyId: string): Promise<StudentProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('company_id', companyId)
    .eq('role', 'student');
  if (error) throw error;
  return data ?? [];
}

/** Returns all published courses for the enrollment selector */
export async function getPublishedCourses(): Promise<CourseOption[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('id, title, slug')
    .eq('is_published', true)
    .order('title');
  if (error) throw error;
  return data ?? [];
}

/** Returns user_ids already enrolled in a course */
export async function getEnrolledUserIds(courseId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('enrollments')
    .select('user_id')
    .eq('course_id', courseId);
  if (error) throw error;
  return (data ?? []).map((r: { user_id: string }) => r.user_id);
}

/** Enrolls a list of user IDs in a course; skips already-enrolled ones. Returns count enrolled. */
export async function enrollStudentsInCourse(
  userIds: string[],
  courseId: string,
): Promise<number> {
  if (userIds.length === 0) return 0;
  const rows = userIds.map(uid => ({ user_id: uid, course_id: courseId }));
  // onConflict ignore so duplicates don't cause errors
  const { data, error } = await supabase
    .from('enrollments')
    .upsert(rows, { onConflict: 'user_id,course_id', ignoreDuplicates: true })
    .select('user_id');
  if (error) throw error;
  return (data ?? []).length;
}
