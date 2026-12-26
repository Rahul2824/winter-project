import { supabase } from '../lib/supabase';
import type { AdminStats, ContactMessage } from '../lib/types';

export const statsService = {
  async getAdminStats(): Promise<AdminStats> {
    const [usersRes, donationsRes, requestsRes] = await Promise.all([
      supabase.from('profiles').select('role'),
      supabase.from('donations').select('status'),
      supabase.from('requests').select('status'),
    ]);

    if (usersRes.error) throw usersRes.error;
    if (donationsRes.error) throw donationsRes.error;
    if (requestsRes.error) throw requestsRes.error;

    const profiles = usersRes.data ?? [];
    const donations = donationsRes.data ?? [];
    const requests = requestsRes.data ?? [];

    return {
      totalUsers: profiles.length,
      totalDonors: profiles.filter((p) => p.role === 'donor').length,
      totalReceivers: profiles.filter((p) => p.role === 'receiver').length,
      totalDonations: donations.length,
      totalRequests: requests.length,
      pendingRequests: requests.filter((r) => r.status === 'pending').length,
      completedDonations: donations.filter((d) => d.status === 'donated').length,
    };
  },
};

export const statsHelpers = {
  async getPublicImpact() {
    const { count } = await supabase
      .from('donations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'donated');
    const { count: avail } = await supabase
      .from('donations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'available');
    const { count: users } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true });
    return { donated: count ?? 0, available: avail ?? 0, members: users ?? 0 };
  },
};

export const contactService = {
  async send(input: { name: string; email: string; subject: string; message: string }) {
    const { error } = await supabase.from('contact_messages').insert(input);
    if (error) throw error;
  },

  async listAll(): Promise<ContactMessage[]> {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as ContactMessage[];
  },
};
