import api from './api';

export interface BillingRecord {
  id: string;
  patientId: string;
  amount: number;
  balance: number;
  description: string;
  serviceDate: string;
  dueDate: string;
  status: 'PENDING' | 'PAID' | 'PARTIAL';
  createdAt: string;
  updatedAt: string;
}

export const billingService = {
  getBills: async () => {
    const { data } = await api.get<{ success: boolean; data: BillingRecord[] }>('/billing');
    return data.data;
  },

  createVideoCallBill: async (payload: { providerId: string; appointmentId?: string }) => {
    const { data } = await api.post<{ success: boolean; data: BillingRecord; message: string }>('/billing/video-call', payload);
    return data.data;
  },

  payBill: async (id: string, amount: number) => {
    const { data } = await api.post<{ success: boolean; data: any; message: string }>(`/billing/${id}/pay`, { amount });
    return data;
  },
};
