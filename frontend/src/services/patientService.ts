import api from './api';

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceGroupNumber?: string;
  riskLevel?: string;
  careProgram?: string;
  engagementStatus?: string;
  tags?: string[];
  allergies?: string[];
  medications?: string[];
  diagnoses?: string[];
  chronicConditions?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PatientFilters {
  search?: string;
  riskLevel?: string;
  careProgram?: string;
  engagementStatus?: string;
  tags?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PatientsResponse {
  success: boolean;
  data: Patient[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const patientService = {
  getPatients: async (filters: PatientFilters = {}) => {
    const { data } = await api.get<PatientsResponse>('/patients', { params: filters });
    return data;
  },

  getPatientById: async (id: string) => {
    const { data } = await api.get<{ success: boolean; data: Patient }>(`/patients/${id}`);
    return data.data;
  },

  createPatient: async (patientData: Partial<Patient>) => {
    const { data } = await api.post<{ success: boolean; data: Patient }>('/patients', patientData);
    return data.data;
  },

  updatePatient: async (id: string, patientData: Partial<Patient>) => {
    const { data } = await api.patch<{ success: boolean; data: Patient }>(`/patients/${id}`, patientData);
    return data.data;
  },

  deletePatient: async (id: string) => {
    const { data } = await api.delete<{ success: boolean; message: string }>(`/patients/${id}`);
    return data;
  },
};
