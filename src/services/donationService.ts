import { supabase } from '../lib/supabase';
import type { Donation, NewDonationInput } from '../lib/types';

export const donationService = {
  async list(options: {
    search?: string;
    category?: string;
    size?: string;
    city?: string;
    onlyAvailable?: boolean;
    donorId?: string;
    limit?: number;
  } = {}): Promise<Donation[]> {
    let query = supabase
      .from('donations')
      .select('*, profiles(full_name, email, phone)')
      .order('created_at', { ascending: false });

    if (options.onlyAvailable) query = query.eq('status', 'available');
    if (options.donorId) query = query.eq('donor_id', options.donorId);
    if (options.category) query = query.eq('category', options.category);
    if (options.size) query = query.eq('size', options.size);
    if (options.city) query = query.ilike('city', `%${options.city}%`);
    if (options.search) {
      query = query.or(
        `title.ilike.%${options.search}%,description.ilike.%${options.search}%`
      );
    }
    if (options.limit) query = query.limit(options.limit);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Donation[];
  },

  async get(id: string): Promise<Donation | null> {
    const { data, error } = await supabase
      .from('donations')
      .select('*, profiles(full_name, email, phone)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as Donation) ?? null;
  },

  async create(input: NewDonationInput): Promise<Donation> {
    const { data, error } = await supabase
      .from('donations')
      .insert(input)
      .select('*, profiles(full_name, email, phone)')
      .single();
    if (error) throw error;
    return data as Donation;
  },

  async update(id: string, updates: Partial<NewDonationInput> & { status?: string }) {
    const { error } = await supabase.from('donations').update(updates).eq('id', id);
    if (error) throw error;
  },

  async remove(id: string) {
    const { error } = await supabase.from('donations').delete().eq('id', id);
    if (error) throw error;
  },
};
