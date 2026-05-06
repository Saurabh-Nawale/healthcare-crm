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

const fetchBills = async (): Promise<BillRecord[]> => {
  const { data } = await api.get<{ success: boolean; data: BillRecord[] }>('/billing');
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
  const payMutation = useMutation({
    mutationFn: payBill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-bills'] }),
  });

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
        <button
          onClick={() => refetch()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all font-medium flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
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
    </div>
  );
}
