import React, { useState } from 'react';
import { User, Lock, Bell, Building, GitBranch, Users, Calendar, FileText, Share2, ShieldCheck, AlertTriangle } from 'lucide-react';

const settingsNav = [
  {
    group: 'ACCOUNT',
    items: [
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'security', label: 'Security', icon: Lock },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ]
  },
  {
    group: 'HOSPITAL',
    items: [
      { id: 'organization', label: 'Organization', icon: Building },
      { id: 'branches', label: 'Branches', icon: GitBranch },
      { id: 'members', label: 'Members & Roles', icon: Users },
    ]
  },
  {
    group: 'CLINICAL',
    items: [
      { id: 'appointments', label: 'Appointments', icon: Calendar },
      { id: 'billing', label: 'Billing & Payments', icon: FileText },
      { id: 'integrations', label: 'Integrations', icon: Share2 },
    ]
  },
  {
    group: 'SYSTEM',
    items: [
      { id: 'compliance', label: 'Compliance & Audit', icon: ShieldCheck },
      { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, isDanger: true },
    ]
  }
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6 animate-fade-in-up pb-10 flex flex-col h-[calc(100vh-100px)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your workspace preferences and system configurations.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-2 lg:gap-8 flex-1 overflow-hidden">
        {/* Left Sidebar Navigation */}
        <div className="w-full md:w-64 flex-shrink-0 overflow-y-auto pr-2 pb-10 py-2 custom-scrollbar">
          {settingsNav.map((section, idx) => (
            <div key={idx} className="mb-8 last:mb-0">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 px-4">
                {section.group}
              </h3>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive = activeTab === item.id;
                  const ActiveIcon = item.icon;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-all
                          ${isActive 
                            ? 'bg-indigo-50 text-indigo-700 border-l-[3px] border-indigo-600 rounded-r-xl shadow-sm' 
                            : item.isDanger 
                              ? 'text-rose-500 hover:bg-rose-50 border-l-[3px] border-transparent rounded-r-xl'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent rounded-r-xl'
                          }
                        `}
                      >
                        <ActiveIcon className={`w-[18px] h-[18px] ${isActive ? 'text-indigo-600' : ''}`} />
                        {item.label}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Right Content Config Area */}
        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 overflow-y-auto h-full relative">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-100 pb-5">
            {settingsNav.flatMap(s => s.items).find(i => i.id === activeTab)?.label}
          </h2>
          
          {activeTab === 'profile' && (
            <div className="max-w-2xl space-y-8 pb-10">
              <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold shadow-sm">
                  DU
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Demo User</h3>
                  <p className="text-slate-500 text-sm font-medium">Administrator</p>
                  <div className="flex gap-3 mt-4">
                    <button className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">Change Avatar</button>
                    <button className="px-4 py-2 text-rose-500 hover:bg-rose-50 rounded-xl text-sm font-semibold transition-colors">Remove</button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">First Name</label>
                  <input type="text" defaultValue="Demo" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
                  <input type="text" defaultValue="User" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <input type="email" defaultValue="demo@healthcrm.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Timezone</label>
                  <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900">
                    <option>Pacific Time (PT)</option>
                    <option>Eastern Time (ET)</option>
                    <option>Greenwich Mean Time (GMT)</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold tracking-wide hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30">Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="max-w-2xl p-8 bg-rose-50 border border-rose-100 rounded-3xl">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mb-6">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-rose-700 mb-3">Delete HealthCRM Workspace</h3>
              <p className="text-sm font-medium text-rose-600/80 mb-8 leading-relaxed">
                Once you delete a workspace, there is no going back. This action immediately wipes all patient records, stored cloud billing invariants, and permanently disengages your active audit logs. Please be absolutely certain.
              </p>
              <button className="bg-rose-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg shadow-rose-600/20">Delete Workspace Permanently</button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="max-w-2xl space-y-6 pb-10">
              <div className="bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-5">Change Password</h3>
                <div className="space-y-4">
                  <input type="password" placeholder="Current Password" className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium shadow-sm" />
                  <input type="password" placeholder="New Password" className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium shadow-sm" />
                  <div className="pt-2">
                    <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold tracking-wide hover:bg-slate-800 transition-colors shadow-lg">Update Password</button>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Two-Factor Authentication</h3>
                  <p className="text-sm font-medium text-slate-500 mt-1">Add an extra layer of security to your account.</p>
                </div>
                <div className="w-14 h-7 bg-indigo-600 rounded-full relative cursor-pointer shadow-inner border border-indigo-700/50">
                  <div className="w-5 h-5 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="max-w-2xl space-y-4 pb-10">
              {['Email Alerts', 'SMS Notifications', 'Weekly Digest', 'New Appointment Push', 'Billing Failure Alerts'].map((notif, i) => (
                <div key={i} className="flex items-center justify-between p-6 bg-white border border-slate-100 shadow-sm rounded-2xl hover:border-indigo-100 hover:shadow-md transition-all cursor-pointer">
                  <span className="font-bold text-slate-700">{notif}</span>
                  <input type="checkbox" defaultChecked={i !== 2} className="w-5 h-5 accent-indigo-600 cursor-pointer" />
                </div>
              ))}
              <div className="pt-4 flex justify-end">
                <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold tracking-wide hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30">Save Preferences</button>
              </div>
            </div>
          )}

          {activeTab === 'organization' && (
            <div className="max-w-2xl space-y-6 pb-10">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Hospital / Clinic Name</label>
                  <input type="text" defaultValue="HealthCRM General" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Address Location</label>
                  <textarea className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl h-28 font-medium focus:ring-2 focus:ring-indigo-500 outline-none" defaultValue="123 Medical Parkway&#10;Suite 400&#10;San Francisco, CA 94103" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Contact Phone</label>
                  <input type="text" defaultValue="+1 (555) 123-4567" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="pt-4">
                  <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold tracking-wide hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30">Commit Details</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branches' && (
            <div className="space-y-6 pb-10">
              <div className="flex justify-end">
                <button className="bg-indigo-50 text-indigo-700 font-bold px-6 py-3 rounded-xl border border-indigo-100 hover:bg-indigo-100 transition-colors shadow-sm">+ Add New Branch</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {['Downtown ER', 'Westside Clinic', 'North Wing Pediatrics', 'Remote Telehealth Center'].map((b, i) => (
                  <div key={b} className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl transition-all group">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                      <GitBranch className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{b}</h3>
                    <p className="text-sm font-medium text-emerald-600 bg-emerald-50 w-max px-2.5 py-1 rounded-lg mb-6">Active Node</p>
                    <div className="border-t border-slate-100 pt-4">
                      <button className="text-sm text-slate-500 group-hover:text-indigo-600 font-bold transition-colors w-full text-left">Manage Routing Setup →</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6 pb-10">
              <div className="flex justify-end">
                <button className="bg-slate-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-md">Generate Invite Link</button>
              </div>
              <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                <div className="grid grid-cols-4 bg-slate-50 p-5 text-[11px] uppercase tracking-widest font-bold text-slate-400 border-b border-slate-100">
                  <span className="col-span-2">Staff Member</span>
                  <span>System Role</span>
                  <span>Portal Status</span>
                </div>
                {[
                  {n: 'Demo User', r: 'Administrator', s: 'Active', c: 'text-emerald-600', m: 'demo@healthcrm.com'},
                  {n: 'Dr. Sarah Jenkins', r: 'Physician', s: 'Active', c: 'text-emerald-600', m: 'sarah.j@healthcrm.com'},
                  {n: 'Michael Chen', r: 'Nurse Practitioner', s: 'Offline', c: 'text-slate-400', m: 'michael.c@healthcrm.com'},
                  {n: 'Emily Davis', r: 'Billing Agent', s: 'Active', c: 'text-emerald-600', m: 'emily.d@healthcrm.com'},
                ].map((m,i)=> (
                  <div key={i} className="grid grid-cols-4 p-5 border-b border-slate-50 last:border-0 hover:bg-indigo-50/30 transition-colors items-center">
                    <div className="col-span-2 flex flex-col">
                      <span className="font-bold text-slate-900 text-sm">{m.n}</span>
                      <span className="text-xs font-medium text-slate-500 mt-0.5">{m.m}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-600">{m.r}</span>
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-lg w-max ${m.s === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{m.s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="max-w-2xl space-y-6 pb-10">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Default Booking Duration</label>
                  <select className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer">
                    <option>15 Minutes (Express)</option>
                    <option selected>30 Minutes (Standard)</option>
                    <option>45 Minutes (Extended)</option>
                    <option>60 Minutes (Consultation)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-6 border border-slate-200 rounded-2xl bg-indigo-50/50">
                  <div>
                    <h3 className="font-bold text-indigo-900">Telehealth Auto-Generation</h3>
                    <p className="text-sm font-medium text-indigo-700 mt-1">Inject dynamic Zoom links into virtual bookings instantly.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-6 h-6 accent-indigo-600 cursor-pointer" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="max-w-2xl space-y-6 pb-10">
              <div className="p-6 md:p-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-between shadow-lg shadow-emerald-500/20 text-white relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold tracking-wide flex items-center gap-2"><Lock className="w-5 h-5"/> Stripe Connected</h3>
                  <p className="text-sm font-medium text-emerald-100 mt-1">Payments actively routing to Bank Acc ****3392</p>
                </div>
                <button className="px-5 py-2.5 bg-white text-emerald-700 rounded-xl text-sm font-bold shadow-md hover:bg-emerald-50 transition-colors relative z-10">Manage Link</button>
              </div>
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Default Tax Rate (%)</label>
                  <input type="number" defaultValue="0.00" step="0.01" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Accepted Payment Methods</label>
                  <div className="flex gap-3 mt-3">
                    <span className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-sm font-bold cursor-pointer hover:bg-slate-200">Credit Card</span>
                    <span className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-sm font-bold cursor-pointer hover:bg-slate-200">ACH Transfer</span>
                    <span className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg text-sm font-bold cursor-pointer">+ Add Gateway</span>
                  </div>
                </div>
                <div className="pt-4">
                  <button className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold tracking-wide hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30">Save Billing Config</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
              {[
                {app: 'Epic EHR Network', desc: 'Securely sync patient histories', active: true},
                {app: 'Quest Diagnostics', desc: 'Auto-import clinical lab results', active: false},
                {app: 'OpenEMR Instance', desc: 'Full electronic health records node', active: true},
                {app: 'Zoom Healthcare', desc: 'HIPAA compliant virtual meetings', active: true},
                {app: 'Athenahealth API', desc: 'Cross-cloud medical billing sync', active: false},
              ].map(int => (
                <div key={int.app} className="flex flex-col p-6 bg-white border border-slate-100 shadow-sm rounded-3xl hover:shadow-xl transition-all">
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{int.app}</h3>
                    <p className="text-sm font-medium text-slate-500">{int.desc}</p>
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 flex items-center gap-1.5 rounded-lg ${int.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                      <span className={`w-2 h-2 rounded-full ${int.active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      {int.active ? 'Operational' : 'Disconnected'}
                    </span>
                    <button className={`px-5 py-2 rounded-xl text-sm font-bold transition-colors ${int.active ? 'bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100'}`}>
                      {int.active ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'compliance' && (
            <div className="max-w-2xl space-y-6 pb-10">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2">HIPAA Action Log Retention</h3>
                  <select className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-none cursor-pointer text-slate-900">
                    <option>5 Years</option>
                    <option selected>7 Years (Legally Required Basis)</option>
                    <option>10 Years (Extended)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-6 border border-amber-200 rounded-2xl bg-amber-50/50 mt-6">
                  <div className="pr-4">
                    <h3 className="font-bold text-amber-900 flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> Auto-Redact PII Core</h3>
                    <p className="text-sm font-medium text-amber-700 mt-1">Strips distinct patient identifiers directly before downstream analytic processing.</p>
                  </div>
                  <div className="w-14 h-7 bg-amber-500 rounded-full relative cursor-pointer shadow-inner shrink-0">
                    <div className="w-5 h-5 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
