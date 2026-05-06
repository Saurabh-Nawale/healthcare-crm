import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  Calendar, 
  Search, 
  Clock, 
  Stethoscope, 
  Send, 
  User, 
  Activity,
  History,
  ClipboardList,
  Video,
  Phone
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import api from '../services/api';
import { useEffect } from 'react';

const dummyPatients = [
  { id: '1', name: 'James Wilson', condition: 'Hypertension', nextVisit: '10:30 AM', status: 'Waiting', lastMsg: 'I feeling much better after the new meds.', avatar: 'https://i.pravatar.cc/150?u=james' },
  { id: '2', name: 'Elena Rodriguez', condition: 'Post-op Recovery', nextVisit: '11:45 AM', status: 'Upcoming', lastMsg: 'Can I resume light exercise next week?', avatar: 'https://i.pravatar.cc/150?u=elena' },
  { id: '3', name: 'Marcus Chen', condition: 'Diabetes Type 2', nextVisit: '02:00 PM', status: 'Upcoming', lastMsg: 'Blood sugar levels are stabilizing.', avatar: 'https://i.pravatar.cc/150?u=marcus' },
  { id: '4', name: 'Sarah Miller', condition: 'Annual Physical', nextVisit: '03:30 PM', status: 'Completed', lastMsg: 'Thank you for the detailed report.', avatar: 'https://i.pravatar.cc/150?u=sarah' },
];

export default function DoctorPortal() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [note, setNote] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, sender: 'patient', text: 'Doctor, I feeling much better after the new meds.', time: '09:12 AM' },
    { id: 2, sender: 'doctor', text: 'That is great news, James! Have you noticed any side effects?', time: '09:45 AM' },
    { id: 3, sender: 'patient', text: 'No side effects so far. Energy levels are up too.', time: '10:05 AM' },
  ]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      const mapped = res.data.data.map((apt: any) => ({
        id: apt.id,
        name: `${apt.patient?.firstName} ${apt.patient?.lastName}`,
        condition: apt.notes || 'Routine Checkup',
        nextVisit: new Date(apt.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: apt.status === 'SCHEDULED' ? 'Upcoming' : apt.status,
        avatar: `https://i.pravatar.cc/150?u=${apt.patient?.id}`
      }));
      setAppointments(mapped);
      if (mapped.length > 0) setSelectedPatient(mapped[0]);
    } catch (err) {
      console.error('Failed to fetch doctor appointments', err);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    setMessages([...messages, {
      id: Date.now(),
      sender: 'doctor',
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    setNewMessage('');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="p-2.5 bg-blue-600 rounded-2xl text-white">
              <Stethoscope className="w-8 h-8" />
            </span>
            Doctor Portal
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-2 ml-14">
            Welcome, Dr. {user?.lastName}. You have {appointments.length} appointments today.
          </p>
        </div>
        
        <div className="flex gap-3">
           <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">{appointments.length}</div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Appointments</p>
                <p className="text-sm font-bold text-slate-700">Today</p>
              </div>
           </div>
           <div className="bg-white px-4 py-2.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">12</div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Messages</p>
                <p className="text-sm font-bold text-slate-700">Unread</p>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patient List Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Patient Queue</h2>
              <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                <Search className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {appointments.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-medium">No patients in queue</div>
              ) : (
                appointments.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPatient(p)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 group ${
                      selectedPatient?.id === p.id 
                      ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-600/20 text-white' 
                      : 'bg-white border-slate-50 hover:border-blue-200 hover:bg-blue-50/50 text-slate-900'
                    }`}
                  >
                    <img src={p.avatar} alt={p.name} className="w-12 h-12 rounded-full border-2 border-white/20 object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${selectedPatient?.id === p.id ? 'text-white' : 'text-slate-900'}`}>
                        {p.name}
                      </p>
                      <p className={`text-xs font-semibold truncate mt-0.5 ${selectedPatient?.id === p.id ? 'text-blue-100 font-medium' : 'text-slate-500'}`}>
                        {p.condition}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-[10px] font-black uppercase tracking-tighter ${selectedPatient?.id === p.id ? 'text-white/80' : 'text-slate-400'}`}>
                        {p.nextVisit}
                      </p>
                      <span className={`inline-block w-2 h-2 rounded-full mt-1 ${p.status === 'Waiting' ? 'bg-amber-400' : p.status === 'Completed' ? 'bg-slate-300' : 'bg-emerald-400'}`} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Interaction Center */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* Clinical Notes */}
             <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex flex-col h-[500px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Clinical Notes</h2>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 mb-4">
                   <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Yesterday, 4:30 PM</span>
                        <History className="w-4 h-4 text-slate-300" />
                      </div>
                      <p className="text-sm font-medium text-slate-700 leading-relaxed">
                        Patient complained of recurring headaches. Prescribed lower dosage of Amlodipine. Recommended follow-up in 2 weeks.
                      </p>
                   </div>
                   <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Oct 24, 2023</span>
                        <History className="w-4 h-4 text-slate-300" />
                      </div>
                      <p className="text-sm font-medium text-slate-700 leading-relaxed">
                        Initial screening completed. Blood pressure 145/95. BMI 28.5. Starting hypertension protocol.
                      </p>
                   </div>
                </div>

                <div className="relative mt-auto">
                   <textarea 
                    placeholder="Add a new clinical note..." 
                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl resize-none outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all text-sm font-medium"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                   />
                   <button className="absolute bottom-3 right-3 bg-purple-600 text-white p-2.5 rounded-xl hover:bg-purple-700 shadow-lg shadow-purple-600/20 transition-all">
                      <Send className="w-4 h-4" />
                   </button>
                </div>
             </div>

             {/* Direct Messaging */}
             <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex flex-col h-[500px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Patient Chat</h2>
                  </div>
                  <div className="flex items-center gap-3">
                     <button onClick={() => alert('Initiating secure voice call...')} className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors"><Phone className="w-4 h-4" /></button>
                     <button onClick={() => alert('Launching telehealth session...')} className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors border border-blue-100"><Video className="w-4 h-4" /></button>
                     <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse ml-1" />
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Online</span>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 mb-4 flex flex-col">
                  {messages.map((m) => (
                    <div key={m.id} className={`max-w-[85%] ${m.sender === 'doctor' ? 'self-end' : 'self-start'}`}>
                      <div className={`p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                        m.sender === 'doctor' 
                        ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-600/10' 
                        : 'bg-slate-100 text-slate-700 rounded-bl-none'
                      }`}>
                        {m.text}
                      </div>
                      <p className={`text-[10px] font-bold text-slate-400 mt-1.5 ${m.sender === 'doctor' ? 'text-right' : 'text-left'}`}>
                        {m.time}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="relative mt-auto">
                   <input 
                    type="text" 
                    placeholder="Type a message to patient..." 
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm font-medium"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                   />
                   <button type="submit" className="absolute top-1.5 right-1.5 bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all">
                      <Send className="w-4 h-4" />
                   </button>
                </form>
             </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                    <Activity className="w-5 h-5" />
                  </div>
                  Vital Signs History (Last 24h)
                </h2>
                <button className="text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors uppercase tracking-widest">Full Report</button>
             </div>
             
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">BP</p>
                   <p className="text-2xl font-black text-slate-900">128/82</p>
                   <p className="text-[10px] font-bold text-emerald-600 mt-1.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Normal
                   </p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Heart Rate</p>
                   <p className="text-2xl font-black text-slate-900">72 bpm</p>
                   <p className="text-[10px] font-bold text-emerald-600 mt-1.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Regular
                   </p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">SpO2</p>
                   <p className="text-2xl font-black text-slate-900">98%</p>
                   <p className="text-[10px] font-bold text-emerald-600 mt-1.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Optimal
                   </p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Temp</p>
                   <p className="text-2xl font-black text-slate-900">98.6 °F</p>
                   <p className="text-[10px] font-bold text-emerald-600 mt-1.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Normal
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
