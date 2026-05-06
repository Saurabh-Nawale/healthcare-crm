import React, { useState } from 'react';
import { GitBranch, Plus, Search, Filter, ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';

const todayGlobal = new Date();
const formattedDateOff = (offsetDays: number) => {
  const d = new Date(todayGlobal);
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const mockReferrals = [
  { id: 'REF-001', patient: 'Sarah Jenkins', type: 'Outbound', specialty: 'Cardiology', doctor: 'Dr. Robert Smith', date: formattedDateOff(-2), status: 'Pending' },
  { id: 'REF-002', patient: 'Michael Chen', type: 'Inbound', specialty: 'General Practice', doctor: 'Dr. Alice Jones', date: formattedDateOff(-1), status: 'Accepted' },
  { id: 'REF-003', patient: 'Emily Davis', type: 'Outbound', specialty: 'Neurology', doctor: 'Dr. William Harris', date: formattedDateOff(0), status: 'Completed' },
];

export default function Referrals() {
  const [searchTerm, setSearchTerm] = useState('');
  
  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Referrals</h1>
          <p className="text-sm text-slate-500 mt-1">Track inbound and outbound patient referrals.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all font-medium flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" />
          Create Referral
        </button>
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center relative z-10">
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search referrals..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-sm font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors w-full md:w-auto">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-widest">
            <tr>
              <th className="px-6 py-5">ID</th>
              <th className="px-6 py-5">Patient</th>
              <th className="px-6 py-5">Type</th>
              <th className="px-6 py-5">Specialty / Doctor</th>
              <th className="px-6 py-5">Status</th>
              <th className="px-6 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {mockReferrals.map(ref => (
              <tr key={ref.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-5 font-bold text-slate-500">{ref.id}</td>
                <td className="px-6 py-5 font-bold text-slate-900">{ref.patient}</td>
                <td className="px-6 py-5">
                  <span className={`flex w-fit items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${ref.type === 'Outbound' ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-700'}`}>
                    {ref.type === 'Outbound' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />} {ref.type}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <div className="font-bold text-slate-700">{ref.specialty}</div>
                  <div className="text-slate-500 font-medium text-xs mt-1">{ref.doctor}</div>
                </td>
                <td className="px-6 py-5">
                  <span className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider ${ref.status === 'Pending' ? 'bg-amber-100/80 text-amber-700' : ref.status === 'Accepted' ? 'bg-blue-100/80 text-blue-700' : 'bg-emerald-100/80 text-emerald-700'}`}>
                    {ref.status}
                  </span>
                </td>
                <td className="px-6 py-5 text-right">
                  <button className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 group-hover:text-indigo-600 transition-colors"><MoreHorizontal className="w-5 h-5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
