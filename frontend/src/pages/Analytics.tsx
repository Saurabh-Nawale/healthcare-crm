import React from 'react';
import { BarChart3, TrendingUp, Users, Calendar, Activity, ArrowUpRight, Download } from 'lucide-react';

export default function Analytics() {
  const today = new Date();
  const chartData = Array.from({length: 7}).map((_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (6 - i), 1);
    const val = Math.floor(40 + (Math.sin(i*2) + 1) * 25); // value between 40 and 90
    return { 
      month: d.toLocaleString('default', { month: 'short' }), 
      value: val, 
      color: i === 6 ? 'bg-indigo-600' : 'bg-indigo-300' 
    };
  });

  const handleExport = () => {
    const reportContent = `===========================================
HEALTHCARE CRM - ANALYTICS REPORT
Date Generated: ${new Date().toLocaleString()}
===========================================

KEY BENCHMARKS
-------------------------------------------
Total Patients: 2,845
Appointments: 1,240
Monthly Revenue: $84,500
Patient Satisfaction: 4.8/5

PATIENT VISIT TRENDS (Last 7 Months)
-------------------------------------------
${chartData.map(d => `- ${d.month}: ${d.value},000 Visits`).join('\n')}

SYSTEM PERFORMANCE
-------------------------------------------
System Uptime: 99.9%
Server Storage Usage: 64%

===========================================
End of Automated Report`;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Analytics_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">View custom clinic statistics and revenue insights.</p>
        </div>
        <button 
          onClick={handleExport}
          className="bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 px-5 py-2.5 rounded-xl shadow-sm transition-all font-medium flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Patients', value: '2,845', trend: '+12.5%', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-100' },
          { title: 'Appointments', value: '1,240', trend: '+8.2%', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-100' },
          { title: 'Monthly Revenue', value: '$84,500', trend: '+24.1%', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-100' },
          { title: 'Patient Satisfaction', value: '4.8/5', trend: '+0.4', icon: Activity, color: 'text-rose-600', bg: 'bg-rose-100' },
        ].map((stat, i) => (
          <div key={i} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} w-max mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-500 mb-1">{stat.title}</p>
            <div className="flex items-end justify-between">
              <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
              <span className="flex items-center text-sm font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900">Patient Visit Trends</h3>
            <button className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">By Month ▼</button>
          </div>
          <div className="h-64 flex items-end justify-between gap-2 px-2 mt-auto">
            {chartData.map((d, i) => (
              <div key={i} className="w-full flex flex-col items-center gap-3 group">
                <div className="w-full relative flex items-end justify-center h-52 rounded-t-xl overflow-hidden hover:bg-slate-50 transition-colors">
                  <div 
                    className={`w-3/4 lg:w-1/2 rounded-t-xl transition-all duration-1000 ease-out ${d.color} group-hover:opacity-80 relative shadow-sm border-t border-x border-white/20`}
                    style={{ height: `${d.value}%` }}
                  >
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      {d.value}k
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45" />
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl shadow-xl p-8 relative overflow-hidden text-white flex flex-col justify-between group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform duration-700 ease-out" />
          <div className="relative z-10">
            <div className="p-3 bg-white/10 w-max rounded-2xl text-indigo-200 mb-6 backdrop-blur-md border border-white/10 shadow-inner">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold mb-3 tracking-wide">Performance Summary</h3>
            <p className="text-indigo-200 text-sm leading-relaxed mb-6 font-medium">
              Your clinic is currently operating in the top 5% of benchmarked healthcare providers in your specific region.
            </p>
          </div>
          <div className="space-y-5 relative z-10 w-full bg-slate-800/40 p-6 rounded-2xl backdrop-blur-sm border border-slate-700/50 shadow-inner">
            <div>
              <div className="flex justify-between items-center text-sm font-medium mb-2">
                <span className="text-slate-200">System Uptime</span>
                <span className="text-emerald-400 font-bold tracking-wider">99.9%</span>
              </div>
              <div className="w-full bg-slate-900/80 rounded-full h-2 overflow-hidden border border-slate-700/30">
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full w-[99%] relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center text-sm font-medium mb-2">
                <span className="text-slate-200">Server Storage Usage</span>
                <span className="text-amber-400 font-bold tracking-wider">64%</span>
              </div>
              <div className="w-full bg-slate-900/80 rounded-full h-2 overflow-hidden border border-slate-700/30">
                <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-2 rounded-full w-[64%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
