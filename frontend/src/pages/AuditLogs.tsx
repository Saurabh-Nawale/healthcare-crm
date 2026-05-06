import React, { useState } from 'react';
import { Shield, Search, Database, User, Settings, AlertTriangle, Key, Filter } from 'lucide-react';

const mockLogs = [
  { id: 'LOG-8821', action: 'Failed Login Attempt', user: 'Unknown IP', icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-100', timestamp: '10:45 AM, Today', risk: 'High' },
  { id: 'LOG-8820', action: 'Patient Record Export', user: 'Dr. Alice Jones', icon: Database, color: 'text-indigo-600', bg: 'bg-indigo-100', timestamp: '09:12 AM, Today', risk: 'Low' },
  { id: 'LOG-8819', action: 'Billing Settings Updated', user: 'Admin User', icon: Settings, color: 'text-slate-600', bg: 'bg-slate-100', timestamp: '08:30 AM, Today', risk: 'Low' },
  { id: 'LOG-8818', action: 'New User Registered', user: 'System Auto', icon: User, color: 'text-emerald-600', bg: 'bg-emerald-100', timestamp: '04:15 PM, Yesterday', risk: 'Medium' },
  { id: 'LOG-8817', action: 'Password Reset Requested', user: 'Emily Davis', icon: Key, color: 'text-amber-600', bg: 'bg-amber-100', timestamp: '02:00 PM, Yesterday', risk: 'Medium' },
];

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Audit Logs</h1>
          <p className="text-sm text-slate-500 mt-1">Review security compliance, system activity, and staff operations.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center relative z-10">
        <div className="relative w-full md:w-[450px]">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search action or user..." 
            className="w-full pl-14 pr-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-sm font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors w-full md:w-auto shadow-sm">
          <Filter className="w-5 h-5 opacity-70" />
          Severity Filter
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8">
        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-100">
          <div className="p-3.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl shadow-inner"><Shield className="w-7 h-7" /></div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Security Timeline</h2>
            <p className="text-xs font-bold uppercase tracking-widest mt-1 text-emerald-600 flex items-center gap-1.5 focus:outline-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> All systems monitored
            </p>
          </div>
        </div>

        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-[28px] md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
          {mockLogs
            .filter(log => log.action.toLowerCase().includes(searchTerm.toLowerCase()) || log.user.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((log) => (
            <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              
              <div className="flex items-center justify-center w-14 h-14 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg relative z-10 bg-white group-hover:scale-110 transition-transform duration-300">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${log.bg} ${log.color}`}>
                  <log.icon className="w-5 h-5" />
                </div>
              </div>

              <div className="w-[calc(100%-4.5rem)] md:w-[calc(50%-3rem)] bg-white border border-slate-100 p-6 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group-hover:border-slate-300 relative group-hover:-translate-y-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-900 text-[15px]">{log.action}</h3>
                  <span className={`text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1.5 rounded-xl border ${log.risk === 'High' ? 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm' : log.risk === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                    {log.risk} RISK
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-sm">{log.user}</span>
                  <span className="text-xs font-bold text-slate-400 flex items-center before:content-['•'] before:mr-3">{log.timestamp}</span>
                </div>
                <div className="mt-4 text-[10px] font-mono text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center group-hover:bg-slate-800 transition-colors group-hover:text-amber-400 group-hover:border-slate-700">
                  <span>ID: {log.id}</span>
                  <span>TRACE: SYS_OK_{Math.floor(Math.random()*1000)}</span>
                </div>
              </div>
            </div>
          ))}
          {mockLogs.filter(log => log.action.toLowerCase().includes(searchTerm.toLowerCase()) || log.user.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
            <div className="py-20 text-center text-slate-400 font-bold bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
              No audit logs match your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
