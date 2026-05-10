import React, { useState } from 'react';
import { CreditCard, DollarSign, Download, Plus, FileText, ArrowRight, MoreHorizontal, X, RefreshCw } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

interface BillRecord {
  id: string;
  patientId: string;
  amount: number;
  balance: number;
  description: string;
  serviceDate: string;
  dueDate: string;
  status: 'PENDING' | 'PAID' | 'PARTIAL';
}

interface PatientOption {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
}

interface GenerateBillForm {
  patientId: string;
  description: string;
  amount: string;
  serviceDate: string;
  dueDate: string;
}

const fetchBills = async (): Promise<BillRecord[]> => {
  const { data } = await api.get<{ success: boolean; data: BillRecord[] }>('/billing');
  return data.data;
};

const fetchPatients = async (): Promise<PatientOption[]> => {
  const { data } = await api.get<{ success: boolean; data: PatientOption[] }>('/patients', {
    params: { limit: 100, sortBy: 'lastName', sortOrder: 'asc' },
  });
  return data.data;
};

const generateBill = async (payload: {
  patientId: string;
  description: string;
  amount: number;
  serviceDate: string;
  dueDate: string;
}) => {
  const { data } = await api.post<{ success: boolean; data: BillRecord; message: string }>('/billing', payload);
  return data.data;
};

const payBill = async ({ id, amount }: { id: string; amount: number }) => {
  const { data } = await api.post(`/billing/${id}/pay`, { amount });
  return data;
};

const handleDownload = (inv: any) => {
  const content = `============================\n       RECEIPT       \n============================\n\nInvoice ID: ${inv.id}\nDescription: ${inv.description}\nService Date: ${inv.serviceDate ? new Date(inv.serviceDate).toLocaleDateString() : 'N/A'}\nAmount: $${inv.amount?.toFixed(2)}\nBalance: $${inv.balance?.toFixed(2)}\nStatus: ${inv.status}\n\n============================\nThank you for using HealthCRM.`;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `BILL_${inv.id}_Receipt.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function Billing() {
  const queryClient = useQueryClient();
  const { data: bills = [], isLoading, refetch } = useQuery({ queryKey: ['admin-bills'], queryFn: fetchBills });
  const { data: patients = [] } = useQuery({ queryKey: ['billing-patients'], queryFn: fetchPatients });
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [billForm, setBillForm] = useState<GenerateBillForm>({
    patientId: '',
    description: '',
    amount: '',
    serviceDate: today,
    dueDate: nextWeek,
  });
  const payMutation = useMutation({
    mutationFn: payBill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-bills'] }),
  });
  const generateMutation = useMutation({
    mutationFn: generateBill,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bills'] });
      setIsGenerateOpen(false);
      setBillForm({
        patientId: '',
        description: '',
        amount: '',
        serviceDate: today,
        dueDate: nextWeek,
      });
    },
  });

  const handleGenerateBill = (e: React.FormEvent) => {
    e.preventDefault();
    generateMutation.mutate({
      patientId: billForm.patientId,
      description: billForm.description,
      amount: Number(billForm.amount),
      serviceDate: billForm.serviceDate,
      dueDate: billForm.dueDate,
    });
  };

  const totalCollected = bills.filter(b => b.status === 'PAID').reduce((s, b) => s + b.amount, 0);
  const totalPending = bills.filter(b => b.status === 'PENDING').reduce((s, b) => s + b.balance, 0);
  const totalOverdue = bills.filter(b => b.status === 'PARTIAL').reduce((s, b) => s + b.balance, 0);

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Billing</h1>
          <p className="text-sm text-slate-500 mt-1">Invoices, claims, and overall financial reporting.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setIsGenerateOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-600/25 transition-all font-medium flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Generate Bill
          </button>
          <button
            onClick={() => refetch()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 group hover:-translate-y-1 transition-transform">
          <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform"><DollarSign className="w-7 h-7" /></div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Collected</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">${totalCollected.toFixed(2)}</p>
          </div>
        </div>
        <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 group hover:-translate-y-1 transition-transform">
          <div className="p-4 bg-amber-100 text-amber-600 rounded-2xl group-hover:scale-110 transition-transform"><CreditCard className="w-7 h-7" /></div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Pending</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">${totalPending.toFixed(2)}</p>
          </div>
        </div>
        <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 group hover:-translate-y-1 transition-transform">
          <div className="p-4 bg-rose-100 text-rose-600 rounded-2xl group-hover:scale-110 transition-transform"><FileText className="w-7 h-7" /></div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Partial</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">${totalOverdue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mt-6">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-900">All Bills</h2>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{bills.length} records</span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500 font-medium">Loading billing records...</div>
        ) : bills.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-medium">No billing records found.</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-100 text-slate-400 text-[11px] font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-5">Bill ID</th>
                <th className="px-6 py-5">Description</th>
                <th className="px-6 py-5">Service Date</th>
                <th className="px-6 py-5">Amount</th>
                <th className="px-6 py-5">Balance</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bills.map(bill => (
                <tr key={bill.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-5 font-bold text-slate-400 text-xs">{bill.id.slice(-8).toUpperCase()}</td>
                  <td className="px-6 py-5 font-bold text-slate-900">{bill.description}</td>
                  <td className="px-6 py-5 font-semibold text-slate-600">
                    {bill.serviceDate ? new Date(bill.serviceDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-6 py-5 font-bold text-slate-700">${bill.amount.toFixed(2)}</td>
                  <td className="px-6 py-5 font-black text-rose-600">${bill.balance.toFixed(2)}</td>
                  <td className="px-6 py-5">
                    <span className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider ${
                      bill.status === 'PAID' ? 'bg-emerald-100/80 text-emerald-700' :
                      bill.status === 'PARTIAL' ? 'bg-amber-100/80 text-amber-700' :
                      'bg-rose-100/80 text-rose-700'
                    }`}>
                      {bill.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleDownload(bill)}
                        className="p-2 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl text-slate-400 group-hover:border-indigo-200 group-hover:text-indigo-600 transition-all shadow-sm"
                        title="Download Receipt"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {bill.status !== 'PAID' && bill.balance > 0 && (
                        <button
                          onClick={() => {
                            if (confirm(`Mark bill as paid? Settling $${bill.balance.toFixed(2)}`)) {
                              payMutation.mutate({ id: bill.id, amount: bill.balance });
                            }
                          }}
                          disabled={payMutation.isPending}
                          className="px-3 py-2 text-[11px] font-black uppercase tracking-wider bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-sm disabled:opacity-50"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isGenerateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleGenerateBill} className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-xl font-black text-slate-900">Generate Bill</h2>
                <p className="text-sm text-slate-500 font-medium mt-1">Create a pending invoice for a patient.</p>
              </div>
              <button type="button" onClick={() => setIsGenerateOpen(false)} className="p-2 rounded-xl hover:bg-white text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Patient</label>
                <select
                  required
                  value={billForm.patientId}
                  onChange={e => setBillForm(prev => ({ ...prev, patientId: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select patient...</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName} ({patient.mrn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Description</label>
                <input
                  required
                  value={billForm.description}
                  onChange={e => setBillForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Consultation, lab test, procedure..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Amount</label>
                  <input
                    required
                    min="0.01"
                    step="0.01"
                    type="number"
                    value={billForm.amount}
                    onChange={e => setBillForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Service Date</label>
                  <input
                    required
                    type="date"
                    value={billForm.serviceDate}
                    onChange={e => setBillForm(prev => ({ ...prev, serviceDate: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Due Date</label>
                <input
                  required
                  type="date"
                  value={billForm.dueDate}
                  onChange={e => setBillForm(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {generateMutation.isError && (
                <div className="px-4 py-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl text-sm font-bold">
                  {(generateMutation.error as any)?.response?.data?.error || 'Unable to generate bill'}
                </div>
              )}
            </div>

            <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsGenerateOpen(false)} className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-600 font-bold hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={generateMutation.isPending} className="px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-60 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {generateMutation.isPending ? 'Generating...' : 'Generate Bill'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
