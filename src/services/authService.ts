import { api, tokenStore } from '../lib/api';
import type { Profile, UserRole } from '../lib/types';
export interface SignUpInput { email:string; password:string; fullName:string; role:Exclude<UserRole,'admin'>; city?:string; phone?:string }
export interface AuthUser { id:string; email:string }
interface AuthResult { token:string; user:AuthUser; profile:Profile }
export const authservice = {
  async getCurrentUser(): Promise<AuthUser|null> { const token=tokenStore.get(); if(!token) return null; try { return (await api<{user:AuthUser}>('/auth/me')).user; } catch { tokenStore.clear(); return null; } },
  async getProfile(userId:string):Promise<Profile|null> { return api<Profile>(`/users/${encodeURIComponent(userId)}`); },
  async signUp(input:SignUpInput):Promise<AuthUser> { const result=await api<AuthResult>('/auth/register',{method:'POST',body:JSON.stringify(input)}); tokenStore.set(result.token); return result.user; },
  async signIn(email:string,password:string):Promise<{user:AuthUser}> { const result=await api<AuthResult>('/auth/login',{method:'POST',body:JSON.stringify({email,password})}); tokenStore.set(result.token); return {user:result.user}; },
  async signOut() { tokenStore.clear(); },
  async resetPassword(_email:string) { throw new Error('Password reset email is not configured yet. The AWS SES email service must be configured before password reset can be enabled.'); },
  async updateProfile(_userId:string,updates:Partial<Pick<Profile,'full_name'|'phone'|'city'>>) { await api('/users/me',{method:'PATCH',body:JSON.stringify(updates)}); },
};
