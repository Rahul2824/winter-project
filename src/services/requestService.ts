import { api } from '../lib/api';
import type { DonationRequest, RequestStatus } from '../lib/types';
export interface CreateRequestInput { donationId:string; donorId:string; message:string; receiverName:string; receiverContact:string; receiverLocation:string }
export const requestService={
 async listForReceiver(_receiverId:string):Promise<DonationRequest[]>{return api('/requests?scope=receiver');},
 async listForDonor(_donorId:string):Promise<DonationRequest[]>{return api('/requests?scope=donor');},
 async listAll():Promise<DonationRequest[]>{return api('/requests?scope=all');},
 async create(input:CreateRequestInput):Promise<DonationRequest>{return api('/requests',{method:'POST',body:JSON.stringify(input)});},
 async updateStatus(id:string,status:RequestStatus){await api(`/requests/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({status})});},
 async countForDonation(donationId:string):Promise<number>{return api(`/donations/${encodeURIComponent(donationId)}/request-count`);},
};
