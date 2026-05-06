import React, { useState } from 'react';
import healthcareData from '../healthcareData.json';
import { Search, Filter, MoreHorizontal, UserPlus, Phone, Mail, Activity } from 'lucide-react';

const patientsData = healthcareData.map((patient: any, index: number) => ({
  id: `PT-${1000 + index}`,
  name: patient.Name,
  email: `${patient.Name.split(' ')[0].toLowerCase()}@example.com`,
  phone: '+1 (555) ' + Math.floor(100+Math.random()*900) + '-' + Math.floor(1000+Math.random()*9000),
  gender: patient.Gender,
  age: patient.Age,
  lastVisit: patient['Date of Admission'],
  status: patient['Admission Type'] === 'Emergency' ? 'Active' : patient['Admission Type'] === 'Urgent' ? 'In Treatment' : 'Inactive',
  avatar: `https://i.pravatar.cc/150?u=${patient.Name.replace(' ', '')}`
}));

export default function Patients() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Patients</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and view all your patient records.</p>
        </div>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 font-medium">
          <UserPlus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center relative z-10">
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by name, ID, or email..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-sm font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors w-full md:w-auto">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <th className="px-8 py-5">Patient Name</th>
                <th className="px-8 py-5">Contact Info</th>
                <th className="px-8 py-5">Age / Gender</th>
                <th className="px-8 py-5">Last Visit</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patientsData.map((patient) => (
                <tr key={patient.id} className="hover:bg-emerald-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <img src={patient.avatar} alt={patient.name} className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover group-hover:scale-105 transition-transform" />
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{patient.name}</div>
                        <div className="text-xs font-medium text-slate-500 mt-1">{patient.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">
                        <Mail className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        {patient.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">
                        <Phone className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        {patient.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="text-sm font-bold text-slate-700">{patient.age} yrs</div>
                    <div className="text-xs font-semibold text-slate-500 mt-1">{patient.gender}</div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
                      <Activity className="w-4 h-4 text-emerald-500" />
                      {patient.lastVisit}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider
                      ${patient.status === 'Active' ? 'bg-emerald-100/80 text-emerald-700' :
                        patient.status === 'In Treatment' ? 'bg-blue-100/80 text-blue-700' :
                        'bg-slate-100 text-slate-600'}`}
                    >
                      {patient.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-5 border-t border-slate-100 flex items-center justify-between text-sm font-medium text-slate-500 bg-slate-50/50">
          <div>Showing 1 to 5 of 124 patients</div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm">Prev</button>
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
