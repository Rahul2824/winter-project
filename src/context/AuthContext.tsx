import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authservice, type AuthUser } from '../services/authService';
import type { Profile, UserRole } from '../lib/types';
interface AuthContextValue { user:AuthUser|null; profile:Profile|null; loading:boolean; role:UserRole|null; signIn:(email:string,password:string)=>Promise<void>; signUp:typeof authservice.signUp; signOut:()=>Promise<void>; refreshProfile:()=>Promise<void> }
const AuthContext=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<AuthUser|null>(null); const [profile,setProfile]=useState<Profile|null>(null); const [loading,setLoading]=useState(true);
 const loadProfile=async(id:string)=>{try{setProfile(await authservice.getProfile(id));}catch{setProfile(null);}};
 useEffect(()=>{let active=true; (async()=>{const current=await authservice.getCurrentUser(); if(!active)return; setUser(current); if(current) await loadProfile(current.id); if(active)setLoading(false);})(); return()=>{active=false;};},[]);
 const value=useMemo<AuthContextValue>(()=>({user,profile,loading,role:profile?.role??null,
  signIn:async(email,password)=>{const result=await authservice.signIn(email,password);setUser(result.user);await loadProfile(result.user.id);},
  signUp:async(input)=>{const created=await authservice.signUp(input);setUser(created);await loadProfile(created.id);return created;},
  signOut:async()=>{await authservice.signOut();setUser(null);setProfile(null);},
  refreshProfile:async()=>{if(user)await loadProfile(user.id);}
 }),[user,profile,loading]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('useAuth must be used within AuthProvider');return ctx;}
