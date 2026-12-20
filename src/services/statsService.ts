import { api } from '../lib/api';
import type { AdminStats, ContactMessage } from '../lib/types';
export const statsService={async getAdminStats():Promise<AdminStats>{return api('/admin/stats');}};
export const statsHelpers={async getPublicImpact(){return api<{donated:number;available:number;members:number}>('/impact');}};
export const contactService={
 async send(input:{name:string;email:string;subject:string;message:string}){await api('/contact',{method:'POST',body:JSON.stringify(input)});},
 async listAll():Promise<ContactMessage[]>{return api('/admin/messages');},
};
