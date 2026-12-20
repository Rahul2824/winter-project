import { api } from '../lib/api';
import type { Donation, NewDonationInput } from '../lib/types';
export const donationService={
 async list(options:{search?:string;category?:string;size?:string;city?:string;onlyAvailable?:boolean;donorId?:string;limit?:number}={}):Promise<Donation[]>{const p=new URLSearchParams();Object.entries(options).forEach(([k,v])=>{if(v!==undefined&&v!==''&&v!==false)p.set(k,String(v));});return api<Donation[]>(`/donations?${p}`);},
 async get(id:string):Promise<Donation|null>{return api<Donation|null>(`/donations/${encodeURIComponent(id)}`);},
 async create(input:NewDonationInput):Promise<Donation>{return api<Donation>('/donations',{method:'POST',body:JSON.stringify(input)});},
 async update(id:string,updates:Partial<NewDonationInput>&{status?:string}){await api(`/donations/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(updates)});},
 async remove(id:string){await api(`/donations/${encodeURIComponent(id)}`,{method:'DELETE'});},
};
