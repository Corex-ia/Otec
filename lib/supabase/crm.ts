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
