import React, { useState } from 'react';
import { Plus, CheckSquare, Clock, AlertCircle, MoreHorizontal } from 'lucide-react';

const initialTasks = [
  { id: 1, title: 'Review lab results for Sarah Jenkins', priority: 'High', type: 'Clinical', status: 'Todo', date: 'Today' },
  { id: 2, title: 'Prescription renewal for Michael Chen', priority: 'Medium', type: 'Administrative', status: 'Todo', date: 'Today' },
  { id: 3, title: 'Follow-up call with Emily Davis', priority: 'Low', type: 'Clinical', status: 'In Progress', date: 'Tomorrow' },
  { id: 4, title: 'Update patient intake forms', priority: 'Medium', type: 'Administrative', status: 'Completed', date: 'Yesterday' }
];

export default function Tasks() {
  const [tasks, setTasks] = useState(initialTasks);

  return (
    <div className="space-y-6 animate-fade-in-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and track your medical and administrative tasks.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all font-medium flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['Todo', 'In Progress', 'Completed'].map(statusGroup => (
          <div key={statusGroup} className="bg-slate-100/50 rounded-3xl p-5 border border-slate-200/60 flex flex-col gap-4">
            <h2 className="font-bold text-slate-700 flex items-center justify-between">
              {statusGroup}
              <span className="bg-slate-200 text-slate-600 text-xs px-2.5 py-1 rounded-full">
                {tasks.filter(t => t.status === statusGroup).length}
              </span>
            </h2>
            <div className="space-y-3">
              {tasks.filter(t => t.status === statusGroup).map(task => (
                <div key={task.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-200 hover:shadow-md transition-all group relative cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-lg
                      ${task.priority === 'High' ? 'bg-rose-100 text-rose-700' : task.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {task.priority}
                    </span>
                    <button className="text-slate-400 hover:text-indigo-600"><MoreHorizontal className="w-4 h-4" /></button>
                  </div>
                  <p className="font-bold text-slate-900 text-sm mb-3 leading-snug">{task.title}</p>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5" /> {task.type}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
