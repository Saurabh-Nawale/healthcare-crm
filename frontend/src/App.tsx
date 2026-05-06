import React, { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import Layout from './components/Layout';
import { useAuthStore } from './stores/authStore';
import api from './services/api';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Communications from './pages/Communications';
import Tasks from './pages/Tasks';
import Referrals from './pages/Referrals';
import Billing from './pages/Billing';
import Analytics from './pages/Analytics';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import PatientPortal from './pages/PatientPortal';
import DoctorPortal from './pages/DoctorPortal';
import Calls from './pages/Calls';

function Page({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  );
}

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState<'ADMIN' | 'PATIENT' | 'DOCTOR'>('ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isRegister) {
        await api.post('/auth/register', {
          email,
          password,
          firstName: firstName || (role === 'ADMIN' ? 'Demo' : 'John'),
          lastName: lastName || (role === 'ADMIN' ? 'Admin' : 'Doe'),
          role: role as any,
        });
      }

      const response = await api.post('/auth/login', { email, password });
      const { token, user: userData } = response.data.data;
      
      localStorage.setItem('token', token);
      login(userData);
      
      const redirectPath = userData.role === 'PATIENT' ? '/patient' : userData.role === 'DOCTOR' ? '/doctor' : '/';
      navigate(redirectPath, { replace: true });
    } catch (error: any) {
      alert(error.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 font-sans">
      <div className="w-full max-w-[440px] rounded-[2.5rem] bg-white p-10 shadow-2xl shadow-indigo-100/50 border border-slate-100 animate-fade-in-up">
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-600/30 mb-6 transform -rotate-6">
             <HeartPulse className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="mt-3 text-slate-500 font-medium">
            {isRegister ? 'Join our healthcare network today' : 'Access your secure medical dashboard'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
           <div className="flex bg-slate-50 p-1.5 rounded-2xl mb-6 gap-1">
             <button type="button" onClick={() => setRole('ADMIN')} className={`flex-1 py-2.5 rounded-xl text-[10px] font-bold transition-all ${role === 'ADMIN' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>ADMIN</button>
             <button type="button" onClick={() => setRole('DOCTOR')} className={`flex-1 py-2.5 rounded-xl text-[10px] font-bold transition-all ${role === 'DOCTOR' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>DOCTOR</button>
             <button type="button" onClick={() => setRole('PATIENT')} className={`flex-1 py-2.5 rounded-xl text-[10px] font-bold transition-all ${role === 'PATIENT' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>PATIENT</button>
           </div>

           {isRegister && (
             <div className="grid grid-cols-2 gap-4 animate-fade-in">
               <input 
                 required 
                 type="text" 
                 placeholder="First Name" 
                 value={firstName}
                 onChange={e => setFirstName(e.target.value)}
                 className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 placeholder:text-slate-400 text-sm" 
               />
               <input 
                 required 
                 type="text" 
                 placeholder="Last Name" 
                 value={lastName}
                 onChange={e => setLastName(e.target.value)}
                 className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 placeholder:text-slate-400 text-sm" 
               />
             </div>
           )}

          <div className="space-y-4">
            <input 
              required 
              type="email" 
              placeholder="Email link (e.g. demo@healthcrm.com)" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 placeholder:text-slate-400 text-sm" 
            />
            <input 
              required 
              type="password" 
              placeholder="Security Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 placeholder:text-slate-400 text-sm" 
            />
          </div>

          <button
            type="submit"
            className={`w-full rounded-2xl px-6 py-5 text-lg font-black tracking-[0.2em] uppercase transition-all shadow-xl transform active:scale-[0.98] hover:scale-[1.02] ${
              role === 'ADMIN' ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/30' : 
              role === 'DOCTOR' ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30' :
              'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/30'
            }`}
          >
            {isRegister ? 'Register Now' : 'Secure Login'}
          </button>
        </form>

        <div className="mt-8 text-center bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-200">
           <button onClick={() => setIsRegister(!isRegister)} className="text-slate-500 text-xs font-bold hover:text-indigo-600 transition-colors">
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Create one now"}
           </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const user = useAuthStore((state) => state.user);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/patient" element={user && user.role === 'PATIENT' ? <PatientPortal /> : <Navigate to="/login" replace />} />
      <Route
        path="/"
        element={user ? (user.role === 'PATIENT' ? <Navigate to="/patient" replace /> : <Layout />) : <Navigate to="/login" replace />}
      >
        <Route index element={user?.role === 'DOCTOR' ? <Navigate to="/doctor" replace /> : <Dashboard />} />
        <Route path="doctor" element={user?.role === 'DOCTOR' ? <DoctorPortal /> : <Navigate to="/" replace />} />
        <Route path="calls" element={<Calls />} />
        <Route path="patients" element={<Patients />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="communications" element={<Communications />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="referrals" element={<Referrals />} />
        <Route path="billing" element={<Billing />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Page title="Workspace" description="Select a section from the navigation." />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}
