import React, { useState } from 'react';
import { Video, Phone, Mic, Camera, Settings, MoreHorizontal, User, Shield, Signal } from 'lucide-react';

const activeCalls = [
  { id: 1, patient: 'Sarah Jenkins', type: 'Video Call', status: 'In Progress', duration: '12:45', avatar: 'https://i.pravatar.cc/150?u=sarah' },
];

const upcomingCalls = [
  { id: 2, patient: 'Michael Chen', type: 'Audio Call', time: '10:30 AM', status: 'Upcoming', avatar: 'https://i.pravatar.cc/150?u=michael' },
  { id: 3, patient: 'Emily Davis', type: 'Video Call', time: '12:00 PM', status: 'Upcoming', avatar: 'https://i.pravatar.cc/150?u=emily' },
];

export default function Calls() {
  const [isCalling, setIsCalling] = useState(true);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Telehealth Calls</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your virtual appointments and patient calls.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2 font-medium">
            <Video className="w-4 h-4" />
            New Link
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Call View */}
        <div className="xl:col-span-2 space-y-6">
          {isCalling ? (
            <div className="bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl relative aspect-video group">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-217359f4b08d?auto=format&fit=crop&q=80&w=1000" 
                className="w-full h-full object-cover opacity-60" 
                alt="Active Call"
              />
              
              <div className="absolute inset-0 flex flex-col justify-between p-8">
                <div className="flex justify-between items-start">
                  <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-white text-sm font-bold tracking-wider uppercase">Live: Sarah Jenkins</span>
                    <span className="text-white/60 text-xs font-mono ml-2">12:45</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-3 bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl text-white hover:bg-white/20 transition-all">
                      <Settings className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="absolute right-8 bottom-32 w-48 h-64 bg-slate-800 rounded-3xl border-4 border-slate-900 shadow-2xl overflow-hidden group-hover:scale-105 transition-transform">
                   <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                      <User className="w-12 h-12 text-slate-500" />
                   </div>
                   <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-lg">
                      <span className="text-white text-[10px] font-bold">Dr. Admin (You)</span>
                   </div>
                </div>

                <div className="flex justify-center items-center gap-6 mb-4">
                  <button className="p-5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white hover:bg-white/30 transition-all">
                    <Mic className="w-6 h-6" />
                  </button>
                  <button className="p-5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white hover:bg-white/30 transition-all">
                    <Video className="w-6 h-6" />
                  </button>
                  <button className="p-6 bg-red-500 rounded-[2rem] text-white hover:bg-red-600 shadow-xl shadow-red-500/40 transition-all transform hover:scale-110 active:scale-95">
                    <Phone className="w-8 h-8 rotate-[135deg]" />
                  </button>
                  <button className="p-5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white hover:bg-white/30 transition-all">
                    <Settings className="w-6 h-6" />
                  </button>
                  <button className="p-5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white hover:bg-white/30 transition-all">
                    <MoreHorizontal className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] p-12 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                <Video className="w-10 h-10 text-slate-300" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">No active calls</h2>
              <p className="text-slate-500 max-w-xs mx-auto mb-8">Start a new video consultation or join an upcoming appointment.</p>
              <button 
                onClick={() => setIsCalling(true)}
                className="px-8 py-3.5 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-600/30 hover:bg-blue-700 transition-all"
              >
                Join Scheduled Call
              </button>
            </div>
          )}

          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900">Call Summary & Notes</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">Encrypted</span>
             </div>
             <textarea 
              placeholder="Take notes during the call..."
              className="w-full h-40 p-5 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm font-medium leading-relaxed"
             />
             <div className="mt-4 flex justify-end gap-3">
                <button className="px-6 py-2.5 text-slate-500 font-bold hover:text-slate-700 transition-colors">Discard</button>
                <button className="px-6 py-2.5 bg-emerald-100 text-emerald-700 font-bold rounded-xl hover:bg-emerald-200 transition-colors">Save Notes</button>
             </div>
          </div>
        </div>

        {/* Sidebar: Upcoming & History */}
        <div className="space-y-6">
           <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Next Calls</h3>
              <div className="space-y-4">
                 {upcomingCalls.map(call => (
                   <div key={call.id} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-50 hover:border-blue-100 hover:bg-blue-50/30 transition-all cursor-pointer group">
                      <img src={call.avatar} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" alt={call.patient} />
                      <div className="flex-1 min-w-0">
                         <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{call.patient}</p>
                         <p className="text-xs font-medium text-slate-500">{call.time}</p>
                      </div>
                      <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                         <Video className="w-4 h-4" />
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-600/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[100px]" />
              <div className="relative z-10">
                <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-lg font-bold mb-2">Secure Connection</h4>
                <p className="text-blue-100/80 text-xs leading-relaxed font-medium">All calls are HIPAA compliant and encrypted point-to-point for your security and patient privacy.</p>
                <div className="mt-6 flex items-center gap-3">
                  <Signal className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-tighter">Connection: Optimal</span>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
