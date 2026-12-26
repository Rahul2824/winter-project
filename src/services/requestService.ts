import { supabase } from '../lib/supabase';
import type { DonationRequest, RequestStatus } from '../lib/types';

export interface CreateRequestInput {
  donationId: string;
  donorId: string;
  message: string;
  receiverName: string;
  receiverContact: string;
  receiverLocation: string;
}

export const requestService = {
  async listForReceiver(receiverId: string): Promise<DonationRequest[]> {
    const { data, error } = await supabase
      .from('requests')
      .select('*, donations(*), profiles(full_name, email, phone)')
      .eq('receiver_id', receiverId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as DonationRequest[];
  },

  async listForDonor(donorId: string): Promise<DonationRequest[]> {
    const { data, error } = await supabase
      .from('requests')
      .select('*, donations(*), profiles(full_name, email, phone)')
      .eq('donor_id', donorId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as DonationRequest[];
  },

  async listAll(): Promise<DonationRequest[]> {
    const { data, error } = await supabase
      .from('requests')
      .select('*, donations(*), profiles(full_name, email, phone)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as DonationRequest[];
  },

  async create(input: CreateRequestInput): Promise<DonationRequest> {
    const { data, error } = await supabase
      .from('requests')
      .insert({
        donation_id: input.donationId,
        donor_id: input.donorId,
        message: input.message,
        receiver_name: input.receiverName,
        receiver_contact: input.receiverContact,
        receiver_location: input.receiverLocation,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as DonationRequest;
  },

  async updateStatus(id: string, status: RequestStatus) {
    const patch: Record<string, unknown> = { status };
    if (status !== 'pending') patch.responded_at = new Date().toISOString();
    const { error } = await supabase.from('requests').update(patch).eq('id', id);
    if (error) throw error;
  },

  async countForDonation(donationId: string): Promise<number> {
    const { count, error } = await supabase
      .from('requests')
      .select('id', { count: 'exact', head: true })
      .eq('donation_id', donationId)
      .eq('status', 'pending');
    if (error) throw error;
    return count ?? 0;
  },
};
