import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MoreVertical, Plus, ChevronLeft, ChevronRight, Video, MapPin, X, Trash2 } from 'lucide-react';
import api from '../services/api';

// initialSchedule removed to use real data

export default function Appointments() {
  const actualToday = new Date();
  
  // Controls the displayed month/year in the calendar sidebar
  const [viewDate, setViewDate] = useState(new Date(actualToday.getFullYear(), actualToday.getMonth(), 1));
  
  const currentMonth = viewDate.toLocaleString('default', { month: 'long' });
  const currentYear = viewDate.getFullYear();
  const daysInMonth = new Date(currentYear, viewDate.getMonth() + 1, 0).getDate();

  // Controls the specific active day chosen in the calendar grid
  const [selectedDay, setSelectedDay] = useState(actualToday.getDate());
  const [selectedMonth, setSelectedMonth] = useState(actualToday.getMonth());
  const [selectedYear, setSelectedYear] = useState(actualToday.getFullYear());

  const activeDateKey = `${selectedYear}-${selectedMonth}-${selectedDay}`;

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments');
      const mapped = res.data.data.map((apt: any) => {
        const date = new Date(apt.scheduledDate);
        return {
          id: apt.id,
          time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          duration: '30m', 
          patient: `${apt.patient?.firstName} ${apt.patient?.lastName}`,
          type: apt.type,
          status: apt.status === 'SCHEDULED' ? 'Upcoming' : apt.status,
          location: apt.location || 'Telehealth',
          isVideo: apt.type === 'TELEHEALTH',
          avatar: `https://i.pravatar.cc/150?u=${apt.patient?.id}`,
          dateKey: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
        };
      });
      setAppointments(mapped);
    } catch (err) {
      console.error('Failed to fetch appointments', err);
    } finally {
      setLoading(false);
    }
  };



  const activeSchedule = appointments.filter(apt => apt.dateKey === activeDateKey);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newApt, setNewApt] = useState({ patient: '', type: 'Checkup', time: '09:00 AM' });



  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    setSelectedMonth(viewDate.getMonth());
    setSelectedYear(currentYear);
  };

  const nextMonth = () => setViewDate(new Date(currentYear, viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(currentYear, viewDate.getMonth() - 1, 1));

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry = {
      id: Date.now(),
      patient: newApt.patient,
      type: newApt.type,
      time: newApt.time,
      duration: '30m',
      status: 'Upcoming',
      location: 'Room 101',
      avatar: `https://i.pravatar.cc/150?u=${newApt.patient.replace(' ', '')}`
    };


    setIsModalOpen(false);
    setNewApt({ patient: '', type: 'Checkup', time: '09:00 AM' });
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.delete(`/appointments/${appointmentId}`);
      setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
    } catch (err) {
      alert('Failed to delete appointment');
    }
  };
  
  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Appointments</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your schedule and upcoming patient visits.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Appointment
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Sidebar: Calendar & Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{currentMonth} {currentYear}</h3>
              <div className="flex gap-1 border border-slate-200 rounded-lg p-1">
                <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded-md transition-colors"><ChevronLeft className="w-4 h-4 text-slate-500" /></button>
                <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded-md transition-colors"><ChevronRight className="w-4 h-4 text-slate-500" /></button>
              </div>
            </div>
            
            {/* Simple mock calendar grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-xs mb-3 font-semibold text-slate-400">
              <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[13px]">
              {[...Array(daysInMonth)].map((_, i) => {
                const day = i + 1;
                const isSelected = day === selectedDay && viewDate.getMonth() === selectedMonth && currentYear === selectedYear;
                const isToday = day === actualToday.getDate() && viewDate.getMonth() === actualToday.getMonth() && currentYear === actualToday.getFullYear();
                
                return (
                  <button 
                    key={day} 
                    onClick={() => handleSelectDay(day)}
                    className={`aspect-square flex items-center justify-center rounded-full font-medium transition-colors
                      ${isSelected ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold' : 
                        isToday ? 'bg-slate-100 text-indigo-600 font-bold border border-indigo-100' : 
                        'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600'}
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-3xl shadow-md p-6 text-white relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[100px] pointer-events-none group-hover:scale-125 transition-transform duration-500" />
             <div className="relative z-10">
               <h3 className="text-indigo-100 text-sm font-medium mb-1 drop-shadow-sm">Today's Load</h3>
               <p className="text-3xl font-bold mb-4 drop-shadow-md">6 Patients</p>
               <div className="space-y-3">
                 <div className="flex justify-between items-center text-sm font-medium">
                   <span className="text-indigo-100">Completed</span>
                   <span className="text-white">{activeSchedule.filter(a => a.status === 'Completed').length}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm font-medium">
                   <span className="text-indigo-100">Remaining</span>
                   <span className="text-white">{activeSchedule.filter(a => a.status !== 'Completed').length}</span>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Right Area: Timetable */}
        <div className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h2 className="text-xl font-bold text-slate-900">
              Schedule for {selectedDay === actualToday.getDate() && selectedMonth === actualToday.getMonth() && selectedYear === actualToday.getFullYear() ? 'Today' : `${new Date(selectedYear, selectedMonth).toLocaleString('default', {month:'long'})} ${selectedDay}, ${selectedYear}`}
            </h2>
            <div className="flex gap-2 shrink-0">
              <button 
                onClick={() => {
                  setViewDate(new Date(actualToday.getFullYear(), actualToday.getMonth(), 1));
                  handleSelectDay(actualToday.getDate());
                }}
                className={`px-4 py-2 font-semibold rounded-xl text-sm transition-colors bg-indigo-50 text-indigo-700 hover:bg-indigo-100`}
              >
                Today
              </button>
            </div>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-20 md:left-24 top-0 bottom-0 w-0.5 bg-slate-100" />
            
            <div className="space-y-8">
              {activeSchedule.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-medium bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  No appointments scheduled for this date.
                </div>
              ) : (
                activeSchedule.map((apt) => (
                <div key={apt.id} className="relative flex items-start gap-4 md:gap-6 group hover:-translate-y-1 transition-transform duration-300">
                  {/* Time column */}
                  <div className="w-16 md:w-20 pt-4 flex flex-col items-end shrink-0 relative z-10 bg-white">
                    <span className="text-sm font-bold text-slate-900 leading-none">{apt.time.split(' ')[0]}</span>
                    <span className="text-xs font-semibold text-slate-400 mt-1">{apt.time.split(' ')[1]}</span>
                  </div>
                  
                  {/* Node */}
                  <div className={`absolute left-20 md:left-24 w-4 h-4 rounded-full border-4 border-white shadow-sm -translate-x-[7px] mt-4 z-10
                    ${apt.status === 'Completed' ? 'bg-emerald-500' :
                      apt.status === 'In Progress' ? 'bg-blue-500' :
                      apt.status === 'Waiting' ? 'bg-amber-500' :
                      'bg-indigo-500'}
                  `} />

                  {/* Card */}
                  <div className={`flex-1 rounded-3xl p-5 border shadow-sm transition-all relative overflow-hidden z-0
                    ${apt.status === 'In Progress' ? 'bg-blue-50 border-blue-100 shadow-blue-100/50' : 'bg-white border-slate-100 group-hover:shadow-lg group-hover:border-slate-200'}
                  `}>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 relative z-10">
                      
                      <div className="flex items-center gap-4">
                        <img src={apt.avatar} alt={apt.patient} className="w-14 h-14 rounded-full shadow-sm object-cover border-2 border-white group-hover:scale-105 transition-transform duration-300" />
                        <div>
                          <h4 className={`text-lg font-bold ${apt.status === 'In Progress' ? 'text-blue-900' : 'text-slate-900'}`}>
                            {apt.patient}
                          </h4>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <span className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg ${apt.status === 'In Progress' ? 'bg-white text-blue-700 shadow-sm' : 'bg-slate-100 text-slate-600'}`}>
                              {apt.type}
                            </span>
                            <span className={`text-xs font-medium flex items-center gap-1.5 ${apt.status === 'In Progress' ? 'text-blue-600' : 'text-slate-500'}`}>
                              <Clock className="w-4 h-4 opacity-70" /> {apt.duration}
                            </span>
                            <span className={`text-xs font-medium flex items-center gap-1.5 ${apt.status === 'In Progress' ? 'text-blue-600' : 'text-slate-500'}`}>
                              {apt.isVideo ? <Video className="w-4 h-4 opacity-70" /> : <MapPin className="w-4 h-4 opacity-70" />} 
                              {apt.location}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 mt-2 sm:mt-0">
                        <span className={`text-[11px] font-bold px-3.5 py-1.5 rounded-xl uppercase tracking-wider
                          ${apt.status === 'Completed' ? 'bg-emerald-100/80 text-emerald-700' :
                            apt.status === 'In Progress' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' :
                            apt.status === 'Waiting' ? 'bg-amber-100/80 text-amber-700' :
                            'bg-slate-100 text-slate-600'}`}
                        >
                          {apt.status}
                        </span>
                        <div className="flex gap-1 items-center mt-2 sm:mt-0">
                          <button 
                            onClick={() => handleDeleteAppointment(apt.id)}
                            className="p-2 rounded-xl transition-all text-slate-300 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete Appointment"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          <button className={`p-2 rounded-xl transition-all ${apt.status === 'In Progress' ? 'text-blue-400 hover:text-blue-700 hover:bg-white' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}>
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Add Appointment Modal */}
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
