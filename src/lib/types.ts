export type UserRole = 'donor' | 'receiver' | 'admin';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  role: UserRole;
  phone: string;
  city: string;
  created_at: string;
  updated_at: string;
}

export type DonationStatus = 'available' | 'reserved' | 'donated' | 'removed';
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed';

export interface Donation {
  id: string;
  donor_id: string;
  title: string;
  description: string;
  category: string;
  size: string;
  condition: string;
  quantity: number;
  pickup_location: string;
  city: string;
  images: string[];
  status: DonationStatus;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, 'full_name' | 'email' | 'phone'> | null;
}

export interface DonationWithRequests extends Donation {
  request_count?: number;
}

export interface DonationRequest {
  id: string;
  donation_id: string;
  receiver_id: string;
  donor_id: string;
  message: string;
  receiver_name: string;
  receiver_contact: string;
  receiver_location: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  responded_at: string | null;
  donations?: Donation | null;
  profiles?: Pick<Profile, 'full_name' | 'email' | 'phone'> | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface AdminStats {
  totalUsers: number;
  totalDonors: number;
  totalReceivers: number;
  totalDonations: number;
  totalRequests: number;
  pendingRequests: number;
  completedDonations: number;
}

export interface NewDonationInput {
  title: string;
  description: string;
  category: string;
  size: string;
  condition: string;
  quantity: number;
  pickup_location: string;
  city: string;
  images: string[];
}
