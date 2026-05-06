import React, { useState } from 'react';
import { Users, Activity, Calendar, DollarSign, ArrowUpRight, ArrowDownRight, Clock, MoreVertical, X } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const today = new Date();
const chartData = Array.from({length: 7}).map((_, i) => {
  const d = new Date(today.getFullYear(), today.getMonth() - (6 - i), 1);
  // predictable random-like deterministic seed
  const p = Math.floor(2000 + (Math.sin(i) + 1) * 1500);
  const r = Math.floor(1300 + (Math.cos(i) + 1) * 4000);
  return { 
    name: d.toLocaleString('default', { month: 'short' }), 
    patients: p, 
    revenue: r 
  };
});

const initialAppointments = [
  { id: 1, patient: 'Sarah Jenkins', type: 'Checkup', time: '09:00 AM', status: 'Completed', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 2, patient: 'Michael Chen', type: 'Dental', time: '10:30 AM', status: 'In Progress', avatar: 'https://i.pravatar.cc/150?u=michael' },
  { id: 3, patient: 'Emily Davis', type: 'Consultation', time: '12:00 PM', status: 'Waiting', avatar: 'https://i.pravatar.cc/150?u=emily' },
  { id: 4, patient: 'Robert Wilson', type: 'Cardiology', time: '02:15 PM', status: 'Upcoming', avatar: 'https://i.pravatar.cc/150?u=robert' },
  { id: 5, patient: 'Jessica Taylor', type: 'Pediatrics', time: '03:45 PM', status: 'Upcoming', avatar: 'https://i.pravatar.cc/150?u=jessica' },
];

const statCards = [
  { title: 'Total Patients', value: '12,423', change: '+12%', isPositive: true, icon: Users, color: 'from-blue-500 to-indigo-600' },
  { title: 'Appointments Today', value: '84', change: '+5%', isPositive: true, icon: Calendar, color: 'from-emerald-400 to-teal-500' },
  { title: 'Pending Reports', value: '12', change: '-2%', isPositive: false, icon: Activity, color: 'from-orange-400 to-rose-500' },
  { title: 'Monthly Revenue', value: '$45,231', change: '+18%', isPositive: true, icon: DollarSign, color: 'from-purple-500 to-fuchsia-600' },
];

export default function Dashboard() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newApt, setNewApt] = useState({ patient: '', type: 'Checkup', time: '09:00 AM' });

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setAppointments([{
      id: Date.now(),
      patient: newApt.patient,
      type: newApt.type,
      time: newApt.time,
      status: 'Upcoming',
      avatar: `https://i.pravatar.cc/150?u=${newApt.patient.replace(' ', '')}`
    }, ...appointments]);
    setIsModalOpen(false);
    setNewApt({ patient: '', type: 'Checkup', time: '09:00 AM' });
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back! Here's what's happening with your clinic today.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 font-medium"
        >
          <Calendar className="w-4 h-4" />
          New Appointment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div 
            key={idx} 
            className="group bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} rounded-bl-[100px] opacity-10 transition-transform duration-500 ease-out group-hover:scale-125`} />
            <div className="flex items-center justify-between relative z-10">
              <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={`flex items-center gap-1 text-sm font-semibold ${stat.isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'} px-2.5 py-1 rounded-full`}>
                {stat.isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {stat.change}
              </div>
            </div>
            <div className="mt-5 relative z-10">
              <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
              <p className="text-3xl font-bold text-slate-900 mt-1.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="xl:col-span-2 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h2 className="text-xl font-bold text-slate-900">Patient Visits Overview</h2>
            <select className="bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl focus:ring-indigo-500 focus:border-indigo-500 p-2.5 px-4 outline-none cursor-pointer hover:bg-slate-100 transition-colors">
              <option>Last 7 months</option>
              <option>Last 30 days</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }} dy={12} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  cursor={{ stroke: '#94a3b8', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="patients" 
                  stroke="#4f46e5" 
                  strokeWidth={3.5} 
                  fillOpacity={1} 
                  fill="url(#colorPatients)" 
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900">Upcoming</h2>
            <button className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">View All</button>
          </div>
          <div className="space-y-1">
            {appointments.map((apt) => (
              <div key={apt.id} className="flex items-center gap-4 p-3.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="relative">
                  <img src={apt.avatar} alt={apt.patient} className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover group-hover:scale-110 transition-transform duration-300" />
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${apt.status === 'In Progress' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{apt.patient}</p>
                  <p className="text-xs font-medium text-slate-500 truncate flex items-center gap-1.5 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    {apt.time} • {apt.type}
                  </p>
                </div>
                <div className="flex flex-col items-end justify-center gap-2">
                  <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider
                    ${apt.status === 'Completed' ? 'bg-emerald-100/80 text-emerald-700' :
                      apt.status === 'In Progress' ? 'bg-blue-100/80 text-blue-700' :
                      apt.status === 'Waiting' ? 'bg-amber-100/80 text-amber-700' :
                      'bg-slate-100 text-slate-700'}`}
                  >
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Appointment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in-up">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">New Appointment</h2>
            <form onSubmit={handleCreateAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Patient Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={newApt.patient}
                  onChange={e => setNewApt({...newApt, patient: e.target.value})}
                  placeholder="E.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Appointment Type</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={newApt.type}
                  onChange={e => setNewApt({...newApt, type: e.target.value})}
                >
                  <option>Checkup</option>
                  <option>Consultation</option>
                  <option>Dental</option>
                  <option>Cardiology</option>
                  <option>Pediatrics</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                <input 
                  required
                  type="time" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={newApt.time}
                  onChange={e => setNewApt({...newApt, time: e.target.value})}
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all mt-4"
              >
                Book Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
