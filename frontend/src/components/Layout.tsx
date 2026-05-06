import { useState, type ReactNode } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  Calendar,
  MessageSquare,
  CheckSquare,
  GitBranch,
  CreditCard,
  BarChart3,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

const navigation = [
  // Admin Navigation
  { name: 'Dashboard', href: '/', icon: Home, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Patients', href: '/patients', icon: Users, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Appointments', href: '/appointments', icon: Calendar, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Referrals', href: '/referrals', icon: GitBranch, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Billing', href: '/billing', icon: CreditCard, roles: ['ADMIN', 'SUPER_ADMIN', 'BILLING'] },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { name: 'Audit Logs', href: '/audit-logs', icon: Shield, roles: ['ADMIN', 'SUPER_ADMIN'] },

  // Shared/Specific Navigation
  { name: 'Dashboard', href: '/doctor', icon: Stethoscope, roles: ['DOCTOR'] },
  { name: 'Communication', href: '/communications', icon: MessageSquare, roles: ['ADMIN', 'SUPER_ADMIN', 'DOCTOR'] },
  { name: 'Calls', href: '/calls', icon: Video, roles: ['DOCTOR'] },
  { name: 'Settings', href: '/settings', icon: Settings, roles: ['ADMIN', 'SUPER_ADMIN', 'DOCTOR'] },
];

export default function Layout({ children }: { children?: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 z-40 w-72 bg-white shadow-2xl">
            <div className="flex items-center justify-between h-20 px-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                   <span className="text-white font-black text-xl">H</span>
                </div>
                <span className="text-xl font-black text-slate-900 tracking-tight">HealthCRM</span>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="px-4 py-6 space-y-2">
              {navigation.filter(item => !item.roles || (user && item.roles.includes(user.role))).map((item) => {
                const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col flex-1 min-h-0 bg-white border-r border-slate-100 shadow-sm">
          <div className="flex items-center h-20 px-8 border-b border-slate-100">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                   <span className="text-white font-black text-xl">H</span>
                </div>
                <span className="text-xl font-black text-slate-900 tracking-tight">HealthCRM</span>
              </div>
          </div>
          <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto custom-scrollbar">
            {navigation.filter(item => !item.roles || (user && item.roles.includes(user.role))).map((item) => {
                const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-5 py-4 rounded-[1.25rem] text-sm font-bold transition-all duration-300 relative group ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/25'
                      : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 mr-4 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'}`} />
                  {item.name}
                  {isActive && <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                </Link>
              );
            })}
          </nav>
          <div className="p-6 border-t border-slate-100">
            <div className="bg-slate-50 rounded-3xl p-4 flex items-center gap-3 mb-4">
               <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-xs">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
               </div>
               <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-900 truncate">{user?.firstName} {user?.lastName}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{user?.role?.replace('_', ' ')}</p>
               </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-5 py-3.5 text-sm font-bold text-rose-500 rounded-2xl hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 h-20">
          <div className="flex items-center justify-between h-full px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2.5 -ml-2 text-slate-400 bg-slate-50 rounded-xl lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center flex-1 px-4 lg:ml-0">
              <div className="relative w-full max-w-md group">
                <Search className="absolute w-5 h-5 text-slate-300 left-4 top-1/2 -translate-y-1/2 group-focus-within:text-indigo-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Universal search..."
                  className="w-full py-3.5 pl-12 pr-4 text-sm font-medium bg-slate-50 border border-transparent rounded-[1.25rem] focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-5">
              <button className="relative p-3 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-2xl transition-all border border-transparent hover:border-slate-200">
                <Bell className="w-6 h-6" />
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
              </button>
              
              <div className="hidden lg:flex flex-col items-end">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{new Date().toLocaleDateString('en-US', {weekday: 'long'})}</p>
                 <p className="text-xs font-bold text-slate-900">{new Date().toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'})}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-8">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}
