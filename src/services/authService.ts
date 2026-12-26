import { supabase } from '../lib/supabase';
import type { Profile, UserRole } from '../lib/types';

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  role: Exclude<UserRole, 'admin'>;
  city?: string;
  phone?: string;
}

export const authservice = {
  async getCurrentUser() {
    const { data } = await supabase.auth.getUser();
    return data.user;
  },

  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async signUp(input: SignUpInput) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName,
          role: input.role,
          city: input.city ?? '',
          phone: input.phone ?? '',
        },
      },
    });
    if (error) throw error;
    if (data.user) {
      // keep extra fields (city/phone) on the profile row
      const { error: updErr } = await supabase
        .from('profiles')
        .update({ city: input.city ?? '', phone: input.phone ?? '' })
        .eq('id', data.user.id);
      if (updErr) throw updErr;
    }
    return data.user;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  async updateProfile(userId: string, updates: Partial<Pick<Profile, 'full_name' | 'phone' | 'city'>>) {
    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    if (error) throw error;
  },
};
