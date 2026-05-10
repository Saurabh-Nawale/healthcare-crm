import React, { useState, useEffect, useRef } from 'react';
import { LogOut, Calendar, MessageSquare, Video, User, Star, Send, Phone, Search, HeartPulse, Settings as SettingsIcon, Shield, CreditCard, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';
import { useBills, usePayBill } from '../hooks/useBilling';
import PaymentModal from '../components/PaymentModal';
import api from '../services/api';
import { billingService } from '../services/billingService';
import { useQueryClient } from '@tanstack/react-query';

export default function PatientPortal() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('Doctors');
  const [activeChat, setActiveChat] = useState<any>(null);
  const [chatInput, setChatInput] = useState('');
  const [activeZoom, setActiveZoom] = useState<any>(null);
  const [settingsSubTab, setSettingsSubTab] = useState('personal');
  const [insuranceCards, setInsuranceCards] = useState<{front: string | null, back: string | null}>({front: null, back: null});
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApi = useRef<any>(null);

  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [startingVideoCall, setStartingVideoCall] = useState(false);

  // New Appointment State
  const [aptData, setAptData] = useState({
    providerId: '',
    scheduledDate: '',
    timeSlot: '',
    notes: '',
    type: 'TELEHEALTH'
  });

  function BillingInfo() {
    const { data: bills, isLoading, refetch } = useBills();
    const payMutation = usePayBill();
    const [payingBill, setPayingBill] = useState<any>(null);
    const [successId, setSuccessId] = useState<string | null>(null);

    const handlePaySuccess = (billId: string, amount: number) => {
      payMutation.mutate({ id: billId, amount }, {
        onSuccess: () => {
          setPayingBill(null);
          setSuccessId(billId);
          setTimeout(() => setSuccessId(null), 3000);
          refetch();
        }
      });
    };

    if (isLoading) return (
      <div className="p-12 text-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-bold text-sm">Loading your billing records...</p>
      </div>
    );

    if (!bills || bills.length === 0) return (
      <div className="p-12 flex flex-col items-center gap-4 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
        <CreditCard className="w-12 h-12 text-slate-300" />
        <div className="text-center">
          <p className="font-bold text-slate-700">No billing records found</p>
          <p className="text-slate-400 text-sm mt-1">Your invoices will appear here once generated.</p>
        </div>
      </div>
    );

    const totalPaid   = bills.filter(b => b.status === 'PAID').reduce((s, b) => s + b.amount, 0);
    const totalOwed   = bills.filter(b => b.status !== 'PAID').reduce((s, b) => s + b.balance, 0);

    return (
      <div className="space-y-8">
        {/* Summary strip */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Total Paid</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">₹{totalPaid.toFixed(2)}</p>
          </div>
          <div className="bg-rose-50 rounded-2xl p-4 border border-rose-100">
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Outstanding</p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">₹{totalOwed.toFixed(2)}</p>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bills</p>
            <p className="text-2xl font-extrabold text-slate-700 mt-1">{bills.length}</p>
          </div>
        </div>

        {/* Bill cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bills.map((bill) => (
            <div key={bill.id}
              className={`relative rounded-3xl border p-6 flex flex-col gap-4 transition-all ${
                bill.status === 'PAID'
                  ? 'bg-white border-emerald-100'
                  : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-lg'
              }`}
            >
              {/* Top row */}
              <div className="flex justify-between items-start">
                <div className="flex-1 pr-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {bill.serviceDate ? new Date(bill.serviceDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </p>
                  <h4 className="font-extrabold text-slate-900 mt-1 text-base leading-snug">{bill.description}</h4>
                </div>
                <span className={`shrink-0 px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                  bill.status === 'PAID'    ? 'bg-emerald-100 text-emerald-700' :
                  bill.status === 'PARTIAL' ? 'bg-amber-100 text-amber-700' :
                                             'bg-rose-100 text-rose-700'
                }`}>
                  {bill.status === 'PAID' ? '✓ Paid' : bill.status}
                </span>
              </div>

              {/* Amount breakdown */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Original Bill</span>
                  <span className="font-bold text-slate-800">₹{bill.amount.toFixed(2)}</span>
                </div>
                {bill.balance < bill.amount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Amount Paid</span>
                    <span className="font-bold text-emerald-600">₹{(bill.amount - bill.balance).toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-2 flex justify-between">
                  <span className="font-black text-slate-700 text-sm">Balance Due</span>
                  <span className={`font-black text-sm ${
                    bill.balance === 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}>₹{bill.balance.toFixed(2)}</span>
                </div>
              </div>

              {/* Success flash */}
              {successId === bill.id && (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-emerald-700 text-sm font-bold animate-fade-in-up">
                  <CheckCircle2 className="w-4 h-4" /> Payment recorded successfully!
                </div>
              )}

              {/* Pay button */}
              {bill.balance > 0 ? (
                <button
                  onClick={() => setPayingBill(bill)}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all active:scale-95"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay ₹{bill.balance.toFixed(2)}
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 py-3 bg-emerald-50 rounded-2xl text-emerald-600 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" /> Fully Settled
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Payment modal */}
        {payingBill && (
          <PaymentModal
            bill={payingBill}
            onClose={() => setPayingBill(null)}
            onSuccess={handlePaySuccess}
          />
        )}
      </div>
    );
  }

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/auth/users?role=DOCTOR');
      setDoctorsList(res.data.data.map((d: any) => ({
        ...d,
        name: `Dr. ${d.firstName} ${d.lastName}`,
        spec: d.department || 'General Practice',
        rating: 4.8 + Math.random() * 0.2, // Simulated
        img: `https://i.pravatar.cc/150?u=${d.id}`
      })));
    } catch (err) {
      console.error('Failed to fetch doctors', err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data.data);
    } catch (err) {
      console.error('Failed to fetch appointments', err);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Combine date and time
      const scheduledDate = new Date(`${aptData.scheduledDate}T${aptData.timeSlot}:00`).toISOString();
      
      await api.post('/appointments', {
        providerId: aptData.providerId,
        scheduledDate,
        notes: aptData.notes,
        type: aptData.type,
      });
      
      alert('Appointment booked successfully!');
      setActiveTab('Appointments');
      fetchAppointments();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const startVideoCall = async (provider: any, appointmentId?: string) => {
    if (!provider?.id || startingVideoCall) return;

    setStartingVideoCall(true);
    try {
      await billingService.createVideoCallBill({ providerId: provider.id, appointmentId });
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      queryClient.invalidateQueries({ queryKey: ['admin-bills'] });
      setActiveZoom(provider);
      setActiveTab('Telehealth');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Unable to create the video consultation bill');
    } finally {
      setStartingVideoCall(false);
    }
  };

  useEffect(() => {
    if (activeZoom && activeTab === 'Telehealth' && jitsiContainerRef.current) {
      // Clear previous instance if any
      if (jitsiApi.current) {
        jitsiApi.current.dispose();
      }

      const domain = "meet.jit.si";
      const roomName = `HealthCRM-Consultation-${activeZoom.id}-${user?.id}`;
      
      const options = {
        roomName: roomName,
        width: '100%',
        height: '100%',
        parentNode: jitsiContainerRef.current,
        userInfo: {
          displayName: `${user?.firstName} ${user?.lastName} (Patient)`
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
            'security'
          ],
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
        }
      };

      // @ts-ignore
      jitsiApi.current = new window.JitsiMeetExternalAPI(domain, options);

      jitsiApi.current.addEventListeners({
        readyToClose: () => {
          setActiveZoom(null);
        },
        videoConferenceLeft: () => {
          setActiveZoom(null);
        }
      });
    }

    return () => {
      if (jitsiApi.current) {
        jitsiApi.current.dispose();
        jitsiApi.current = null;
      }
    };
  }, [activeZoom, activeTab]);
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCardUpload = (side: 'front' | 'back', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInsuranceCards(prev => ({...prev, [side]: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeChat) return;

    const userMsg = { id: Date.now(), text: chatInput, sender: 'patient', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    // AI Response Simulation
    setTimeout(() => {
      const responses = [
        `I've noted your concern about "${chatInput}". I'm reviewing your latest charts now.`,
        "That's understandable. Have you noticed any other symptoms alongside this?",
        "I've shared this update with the clinical team. We'll discuss this further during our next telehealth session.",
        "Your health data is being synchronized with our AI diagnostic tool. One moment while I retrieve the analysis.",
        `Hello ${user?.firstName}, thank you for reaching out. Let me look into that for you immediately.`
      ];
      const aiMsg = { 
        id: Date.now() + 1, 
        text: responses[Math.floor(Math.random() * responses.length)], 
        sender: 'doctor', 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Patient Sidebar */}
      <div className="w-full md:w-72 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 relative z-20 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shadow-inner">
            <HeartPulse className="w-6 h-6 text-emerald-600" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">HealthConnect</span>
        </div>
        <div className="p-6 flex items-center gap-4 border-b border-slate-100 bg-emerald-50/30">
          <div className="w-14 h-14 bg-emerald-600 rounded-full flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-emerald-600/30">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <p className="font-bold text-slate-900 text-lg">{user?.firstName} {user?.lastName}</p>
            <p className="text-[11px] font-extrabold text-emerald-600 uppercase tracking-widest mt-0.5">Patient Portal</p>
          </div>
        </div>
        <nav className="p-4 space-y-2 flex-1 mt-2">
          {['Doctors', 'Appointments', 'Medical Records', 'Messages', 'Telehealth', 'Billing', 'Settings'].map((tab) => {
            const Icon = tab === 'Doctors' ? User : tab === 'Appointments' ? Calendar : tab === 'Medical Records' ? FileText : tab === 'Messages' ? MessageSquare : tab === 'Telehealth' ? Video : tab === 'Billing' ? CreditCard : SettingsIcon;
            const isActive = activeTab === tab;
            return (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all text-[15px] ${isActive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
               <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} /> {tab}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
           <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors text-[15px]">
             <LogOut className="w-5 h-5" /> Sign Out
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-slate-50/50 h-[100vh] overflow-y-auto w-full relative custom-scrollbar">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-6 sticky top-0 z-10 flex items-center justify-between shadow-sm">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{activeTab}</h2>
          <div className="relative w-72">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="text" placeholder="Search care network..." className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 shadow-sm rounded-full text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow" />
          </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto">
          
          {/* DOCTORS DIRECTORY */}
          {activeTab === 'Doctors' && (
            <div className="space-y-10 animate-fade-in-up">
              {['Cardiology', 'Dental', 'Neurology'].map(spec => (
                <div key={spec}>
                  <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    Care Network <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full shadow-inner">{doctorsList.length} Available</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {doctorsList.map(doc => (
                      <div key={doc.id} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-300 group hover:-translate-y-1">
                        <div className="flex justify-between items-start mb-6">
                           <img src={doc.img} alt={doc.name} className="w-20 h-20 rounded-full border-4 border-emerald-50 shadow-sm object-cover" />
                           <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl shadow-sm border border-amber-100">
                             <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> {doc.rating.toFixed(1)}
                           </span>
                        </div>
                        <h4 className="text-xl font-bold text-slate-900 mb-1">{doc.name}</h4>
                        <p className="text-sm font-bold text-emerald-600 mb-6 flex items-center gap-1.5"><HeartPulse className="w-4 h-4"/> Certified {doc.spec}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                           <button onClick={() => {setAptData(prev => ({...prev, providerId: doc.id})); setActiveTab('Appointments');}} className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2">
                             Book <Calendar className="w-4 h-4" />
                           </button>
                           <button onClick={() => {setActiveChat(doc); setActiveTab('Messages');}} className="bg-slate-50 hover:bg-slate-100 text-slate-700 py-3 rounded-2xl text-xs font-bold transition-colors flex items-center justify-center gap-2 border border-slate-200">
                             <MessageSquare className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* APPOINTMENTS BOOKING */}
          {activeTab === 'Appointments' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-fade-in-up">
               {/* Booking Form */}
               <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[2rem] shadow-sm border border-slate-100 h-fit">
                  <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                    <div>
                      <h3 className="text-2xl font-extrabold text-slate-900">Schedule Visit</h3>
                      <p className="text-slate-500 font-medium text-sm mt-1">Book an in-person or telehealth visual appointment.</p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-inner">
                      <Calendar className="w-6 h-6" />
                    </div>
                  </div>
                  <form className="space-y-6" onSubmit={handleBooking}>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Select Care Specialist</label>
                      <select 
                        required 
                        value={aptData.providerId}
                        onChange={e => setAptData({...aptData, providerId: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer text-slate-700"
                      >
                        <option value="">Select a verified doctor...</option>
                        {doctorsList.map(d => <option key={d.id} value={d.id}>{d.name} ({d.spec})</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Consultation Date</label>
                        <input 
                          required 
                          type="date" 
                          value={aptData.scheduledDate}
                          onChange={e => setAptData({...aptData, scheduledDate: e.target.value})}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none text-slate-700 cursor-pointer" 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Time Slot</label>
                        <input 
                          required 
                          type="time" 
                          value={aptData.timeSlot}
                          onChange={e => setAptData({...aptData, timeSlot: e.target.value})}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none text-slate-700 cursor-pointer" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Reason for Visit</label>
                      <textarea 
                        required 
                        value={aptData.notes}
                        onChange={e => setAptData({...aptData, notes: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-medium focus:ring-2 focus:ring-emerald-500 outline-none h-32 text-slate-700" 
                        placeholder="Please describe your symptoms or request..."
                      ></textarea>
                    </div>
                    <div className="pt-4">
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg py-4 rounded-2xl shadow-xl shadow-emerald-600/30 transition-all transform hover:-translate-y-1 disabled:bg-slate-400"
                      >
                        {loading ? 'Confirming...' : 'Confirm Appointment Booking'}
                      </button>
                    </div>
                  </form>
               </div>

               {/* Upcoming Appointments List */}
               <div className="lg:col-span-1 space-y-6">
                 <h3 className="text-xl font-bold text-slate-900 border-l-4 border-emerald-600 pl-4">Your Upcoming Visits</h3>
                 <div className="space-y-4">
                   {appointments.length === 0 ? (
                     <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center text-slate-400 font-medium">
                       No pending visits found.
                     </div>
                   ) : (
                     appointments.map(apt => (
                       <div key={apt.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-colors">
                         <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 font-bold border border-emerald-100">
                               {new Date(apt.scheduledDate).getDate()}
                            </div>
                            <div>
                               <h4 className="font-bold text-slate-900">Dr. {apt.provider?.lastName}</h4>
                               <p className="text-xs text-slate-500 font-medium">{new Date(apt.scheduledDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {apt.type}</p>
                            </div>
                         </div>
                         <div className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full w-fit ${apt.status === 'SCHEDULED' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                           {apt.status}
                         </div>
                         {apt.type === 'TELEHEALTH' && (
                           <button 
                             onClick={() => startVideoCall(apt.provider, apt.id)}
                             disabled={startingVideoCall}
                             className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
                           >
                             <Video className="w-4 h-4" /> {startingVideoCall ? 'Preparing Session...' : 'Join Video Session'}
                           </button>
                         )}
                       </div>
                     ))
                   )}
                 </div>
               </div>
             </div>
          )}

          {/* MEDICAL RECORDS (OpenEMR Integration) */}
          {activeTab === 'Medical Records' && (
             <div className="space-y-8 animate-fade-in-up">
               <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-8">
                    <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-xs font-bold border border-indigo-100 flex items-center gap-2">
                       <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                       Synced with OpenEMR
                    </div>
                 </div>
                 <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Electronic Health Records</h3>
                 <p className="text-slate-500 font-medium text-sm mb-8">Verified clinical data retrieved from the centralized OpenEMR network.</p>
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Blood Group</span>
                       <span className="text-2xl font-black text-slate-900">O+ Positive</span>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Allergies</span>
                       <span className="text-sm font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-lg">Penicillin, Peanuts</span>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Chronic Conditions</span>
                       <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">Mild Hypertension</span>
                    </div>
                 </div>
               </div>

               <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                 <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h4 className="font-bold text-slate-900">Clinical Visit History</h4>
                    <button className="text-xs font-bold text-emerald-600 hover:underline">Download All (PDF)</button>
                 </div>
                 <div className="divide-y divide-slate-100">
                   {[
                     { date: 'Oct 12, 2025', diagnosis: 'Annual Wellness Checkup', doctor: 'Dr. Sarah Jenkins', status: 'Finalized' },
                     { date: 'Aug 04, 2025', diagnosis: 'Seasonal Allergy Screening', doctor: 'Dr. Michael Chen', status: 'Finalized' },
                     { date: 'May 19, 2025', diagnosis: 'Initial Cardiology Assessment', doctor: 'Dr. Robert Wilson', status: 'Closed' }
                   ].map((record, i) => (
                     <div key={i} className="p-6 hover:bg-slate-50/80 transition-colors flex items-center justify-between group">
                       <div className="flex items-center gap-6">
                         <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm group-hover:text-emerald-600 transition-colors">
                            <Calendar className="w-5 h-5" />
                         </div>
                         <div>
                           <h5 className="font-bold text-slate-900">{record.diagnosis}</h5>
                           <p className="text-xs font-medium text-slate-500 mt-0.5">{record.doctor} • {record.date}</p>
                         </div>
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">{record.status}</span>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
           )}

          {/* MESSAGES */}
          {activeTab === 'Messages' && (
             <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 flex h-[650px] overflow-hidden animate-fade-in-up">
               <div className="w-1/3 border-r border-slate-100 bg-slate-50/50 overflow-y-auto custom-scrollbar">
                 <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10 font-extrabold text-slate-900 text-lg">Inbox</div>
                 {doctorsList.map(doc => (
                   <div key={doc.id} onClick={() => setActiveChat(doc)} className={`p-5 flex items-center gap-4 cursor-pointer border-b border-slate-100 transition-all ${activeChat?.id === doc.id ? 'bg-white border-l-4 border-l-emerald-600 shadow-sm' : 'hover:bg-white border-l-4 border-l-transparent'}`}>
                     <img src={doc.img} className="w-14 h-14 rounded-full shadow-sm border-2 border-white object-cover" />
                     <div>
                       <h4 className="font-bold text-slate-900 text-[15px]">{doc.name}</h4>
                       <span className="text-xs font-bold text-emerald-600">{doc.spec}</span>
                     </div>
                   </div>
                 ))}
               </div>
               <div className="w-2/3 flex flex-col bg-white overflow-hidden">
                 {activeChat ? (
                   <>
                     <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm z-10">
                       <div className="flex items-center gap-4">
                         <img src={activeChat.img} className="w-12 h-12 rounded-full shadow-md border-2 border-emerald-50 object-cover" />
                         <div>
                           <h4 className="font-extrabold text-slate-900 text-lg">{activeChat.name}</h4>
                           <span className="text-xs font-bold text-emerald-500 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"/> Active Online Session</span>
                         </div>
                       </div>
                       <div className="flex gap-3">
                         <button onClick={() => alert('Initiating secure voice call...')} className="p-3 border border-slate-200 rounded-full hover:bg-slate-50 text-slate-500 shadow-sm transition-colors"><Phone className="w-5 h-5" /></button>
                         <button onClick={() => startVideoCall(activeChat)} disabled={startingVideoCall} className="p-3 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 shadow-sm transition-colors border border-indigo-100 disabled:opacity-60"><Video className="w-5 h-5" /></button>
                       </div>
                     </div>
                     <div className="flex-1 p-8 space-y-6 bg-slate-50/50 overflow-y-auto custom-scrollbar flex flex-col">
                       {/* Initial Greeting */}
                       <div className="bg-white p-5 rounded-3xl rounded-tl-sm shadow-sm border border-slate-100 w-4/5 md:w-3/4">
                         <p className="text-[15px] font-medium text-slate-700 leading-relaxed">Hello {user?.firstName}, I have received your recent lab results over the network. Everything looks well within normal bounds. Let's start a quick telehealth video session to discuss the next steps.</p>
                         <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 mt-3 block">Today, 10:45 AM</span>
                       </div>

                       {/* Dynamic Messages */}
                       {messages.map((msg) => (
                         <div key={msg.id} className={`flex flex-col ${msg.sender === 'patient' ? 'items-end' : 'items-start'}`}>
                           <div className={`p-5 rounded-3xl max-w-[80%] shadow-sm ${msg.sender === 'patient' ? 'bg-emerald-600 text-white rounded-tr-sm' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'}`}>
                             <p className="text-[15px] font-medium leading-relaxed">{msg.text}</p>
                           </div>
                           <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 mt-2 px-1">{msg.timestamp}</span>
                         </div>
                       ))}

                       {isTyping && (
                         <div className="flex items-center gap-2 text-slate-400 ml-2 italic text-sm font-bold animate-pulse">
                           <div className="flex gap-1">
                             <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                             <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                             <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                           </div>
                           {activeChat.name} is typing...
                         </div>
                       )}
                     </div>
                     <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-slate-100 flex items-center gap-4">
                       <input value={chatInput} onChange={e=>setChatInput(e.target.value)} type="text" placeholder="Message your physician securely..." className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-full text-[15px] font-medium outline-none focus:ring-2 focus:ring-emerald-500 shadow-inner" />
                       <button className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:bg-emerald-700 transition-colors shrink-0"><Send className="w-5 h-5 ml-1" /></button>
                     </form>
                   </>
                 ) : (
                   <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/30">
                     <MessageSquare className="w-16 h-16 mb-4 opacity-30" />
                     <p className="font-extrabold text-slate-500 text-lg">Select a physician to open secure chat</p>
                   </div>
                 )}
               </div>
             </div>
          )}

          {/* TELEHEALTH JITSI VIEW */}
          {activeTab === 'Telehealth' && (
             <div className="bg-slate-900 rounded-[2rem] shadow-2xl border-4 border-slate-800 overflow-hidden h-[700px] animate-fade-in-up relative">
               {activeZoom ? (
                 <div ref={jitsiContainerRef} className="w-full h-full" />
               ) : (
                 <div className="flex-1 h-full flex flex-col items-center justify-center text-slate-500 bg-slate-950 px-6 text-center">
                   <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-2xl border border-slate-800">
                     <Video className="w-10 h-10 text-emerald-500 opacity-80" />
                   </div>
                   <h3 className="text-2xl font-extrabold text-white mb-3">No Active Telehealth Instance</h3>
                   <p className="font-medium text-slate-400 max-w-sm mb-8 leading-relaxed">Join via your pending appointments block or request a direct connection out of your inbox.</p>
                   <button onClick={() => setActiveTab('Doctors')} className="bg-emerald-600 text-white px-8 py-3.5 rounded-full font-bold tracking-wide hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95">Find a Care Specialist</button>
                 </div>
               )}
             </div>
          )}

          {/* BILLING & PAYMENTS */}
          {activeTab === 'Billing' && (
            <div className="space-y-8 animate-fade-in-up">
              <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Billing & Payments</h3>
                <p className="text-slate-500 font-medium text-sm mb-8">Manage your healthcare expenses and settle outstanding balances securely.</p>
                
                <BillingInfo />
              </div>
            </div>
          )}

          {/* PATIENT SETTINGS */}
          {activeTab === 'Settings' && (
             <div className="max-w-5xl space-y-8 animate-fade-in-up">
               <div className="bg-white p-8 md:p-10 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-10">
                 <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 pr-0 md:pr-8 pb-8 md:pb-0">
                   <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 text-4xl font-extrabold shadow-inner mx-auto mb-6 border-4 border-emerald-50">
                     {user?.firstName?.[0]}{user?.lastName?.[0]}
                   </div>
                   <h3 className="text-2xl font-bold text-slate-900 text-center">{user?.firstName} {user?.lastName}</h3>
                   <p className="text-sm font-bold text-slate-400 text-center mb-8 tracking-wider uppercase">Patient ID: PAT-88291</p>
                   
                   <div className="space-y-3">
                     <button 
                       onClick={() => setSettingsSubTab('personal')}
                       className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm shadow-sm border transition-all ${settingsSubTab === 'personal' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'text-slate-600 hover:bg-slate-50 border-transparent'}`}
                     >
                       <User className={`w-5 h-5 ${settingsSubTab === 'personal' ? 'text-emerald-600' : 'text-slate-400'}`}/> Personal Data
                     </button>
                     <button 
                       onClick={() => setSettingsSubTab('security')}
                       className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm shadow-sm border transition-all ${settingsSubTab === 'security' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'text-slate-600 hover:bg-slate-50 border-transparent'}`}
                     >
                       <Shield className={`w-5 h-5 ${settingsSubTab === 'security' ? 'text-emerald-600' : 'text-slate-400'}`}/> Security & Login
                     </button>
                     <button 
                       onClick={() => setSettingsSubTab('insurance')}
                       className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm shadow-sm border transition-all ${settingsSubTab === 'insurance' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'text-slate-600 hover:bg-slate-50 border-transparent'}`}
                     >
                       <CreditCard className={`w-5 h-5 ${settingsSubTab === 'insurance' ? 'text-emerald-600' : 'text-slate-400'}`}/> Insurance Profile
                     </button>
                   </div>
                 </div>
                 
                 <div className="flex-1 space-y-8">
                   <h3 className="text-2xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
                     <SettingsIcon className="w-6 h-6 text-slate-400" /> 
                     {settingsSubTab === 'personal' ? 'Personal Data' : settingsSubTab === 'security' ? 'Security & Access' : 'Insurance Coverage'}
                   </h3>

                   {settingsSubTab === 'personal' && (
                     <div className="animate-fade-in-up space-y-8">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div>
                           <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                           <input type="text" defaultValue={user?.firstName} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow" />
                         </div>
                         <div>
                           <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                           <input type="text" defaultValue={user?.lastName} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow" />
                         </div>
                         <div className="md:col-span-2">
                           <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                           <input type="email" defaultValue={user?.email} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow" />
                         </div>
                         <div className="md:col-span-2">
                           <label className="block text-sm font-bold text-slate-700 mb-2">Emergency Contact</label>
                           <input type="text" defaultValue="+1 (555) 987-6543" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow" />
                         </div>
                       </div>
                       <div className="pt-6 border-t border-slate-100 flex justify-end">
                         <button onClick={() => alert('Profile settings updated locally!')} className="bg-slate-900 text-white px-8 py-4 rounded-xl font-bold tracking-wide hover:bg-slate-800 transition-all shadow-lg active:scale-95">Commit Changes</button>
                       </div>
                     </div>
                   )}

                   {settingsSubTab === 'security' && (
                     <div className="animate-fade-in-up space-y-8">
                       <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 space-y-6">
                         <h4 className="text-lg font-bold text-slate-900">Change Security Credentials</h4>
                         <div className="space-y-4">
                           <input type="password" placeholder="Existing Password" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none" />
                           <input type="password" placeholder="New Strong Password" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none" />
                           <button className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-600/30">Reset Password</button>
                         </div>
                       </div>
                       <div className="p-8 border border-slate-100 rounded-3xl flex items-center justify-between">
                         <div className="flex items-center gap-4">
                           <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                             <Shield className="w-6 h-6" />
                           </div>
                           <div>
                             <h4 className="font-bold text-slate-900">Two-Factor Authentication</h4>
                             <p className="text-sm text-slate-500 font-medium">Protect your health records with an extra step.</p>
                           </div>
                         </div>
                         <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                           <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1 shadow-sm"></div>
                         </div>
                       </div>
                     </div>
                   )}

                   {settingsSubTab === 'insurance' && (
                     <div className="animate-fade-in-up space-y-8">
                        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-[2rem] text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-3xl"></div>
                          <div className="relative z-10">
                            <h4 className="text-xl font-bold mb-4 flex items-center gap-2"><CreditCard className="w-6 h-6"/> Active Coverage</h4>
                            <div className="space-y-4 opacity-90">
                              <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="font-medium text-indigo-100">Provider</span>
                                <span className="font-bold">BlueShield Healthcare</span>
                              </div>
                              <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="font-medium text-indigo-100">Policy Number</span>
                                <span className="font-bold">#BS-992-004-LX</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium text-indigo-100">Plan Type</span>
                                <span className="font-bold">PPO Gold Choice</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white p-8 rounded-3xl border border-slate-100 space-y-6">
                           <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-4">Digital Identity Verification</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             {/* Front Side */}
                             <div className="relative group">
                               <input 
                                 type="file" 
                                 id="front-upload" 
                                 className="hidden" 
                                 accept="image/*"
                                 onChange={(e) => handleCardUpload('front', e)}
                               />
                               <label 
                                 htmlFor="front-upload"
                                 className={`p-10 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 overflow-hidden relative min-h-[220px]
                                   ${insuranceCards.front ? 'border-emerald-500 bg-white' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-emerald-300'}
                                 `}
                               >
                                  {insuranceCards.front ? (
                                    <img src={insuranceCards.front} className="absolute inset-0 w-full h-full object-cover rounded-[2rem]" alt="Front side" />
                                  ) : (
                                    <>
                                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-300">
                                        <CreditCard className="w-8 h-8" />
                                      </div>
                                      <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">Front of Card</span>
                                    </>
                                  )}
                                  <div className={`absolute inset-0 bg-emerald-600/80 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300 rounded-[2rem] ${insuranceCards.front ? 'opacity-0 group-hover:opacity-100' : 'hidden'}`}>
                                    <span className="text-white font-bold text-sm">Tap to Change</span>
                                  </div>
                               </label>
                               <div className="mt-3 text-center">
                                 <button onClick={() => document.getElementById('front-upload')?.click()} className="text-emerald-600 font-bold text-sm hover:text-emerald-700 transition-colors">
                                   {insuranceCards.front ? 'Replace Front Image' : 'Upload Front Image'}
                                 </button>
                               </div>
                             </div>

                             {/* Back Side */}
                             <div className="relative group">
                               <input 
                                 type="file" 
                                 id="back-upload" 
                                 className="hidden" 
                                 accept="image/*"
                                 onChange={(e) => handleCardUpload('back', e)}
                               />
                               <label 
                                 htmlFor="back-upload"
                                 className={`p-10 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 overflow-hidden relative min-h-[220px]
                                   ${insuranceCards.back ? 'border-emerald-500 bg-white' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-emerald-300'}
                                 `}
                               >
                                  {insuranceCards.back ? (
                                    <img src={insuranceCards.back} className="absolute inset-0 w-full h-full object-cover rounded-[2rem]" alt="Back side" />
                                  ) : (
                                    <>
                                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-300">
                                        <CreditCard className="w-8 h-8" />
                                      </div>
                                      <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">Back of Card</span>
                                    </>
                                  )}
                                  <div className={`absolute inset-0 bg-emerald-600/80 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300 rounded-[2rem] ${insuranceCards.back ? 'opacity-0 group-hover:opacity-100' : 'hidden'}`}>
                                    <span className="text-white font-bold text-sm">Tap to Change</span>
                                  </div>
                               </label>
                               <div className="mt-3 text-center">
                                 <button onClick={() => document.getElementById('back-upload')?.click()} className="text-emerald-600 font-bold text-sm hover:text-emerald-700 transition-colors">
                                   {insuranceCards.back ? 'Replace Back Image' : 'Upload Back Image'}
                                 </button>
                               </div>
                             </div>
                           </div>
                        </div>
                     </div>
                   )}
                 </div>
               </div>
             </div>
          )}

        </main>
      </div>
    </div>
  );
}
