import React from 'react';
import { ClipboardList, Clock, Activity, CheckCircle, AlertTriangle } from 'lucide-react';

const Stats = ({ tasks }) => {
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  
  // Calculate overdue tasks
  // Overdue = dueDate is in the past (ignoring time) AND status is NOT Completed
  const overdue = tasks.filter(t => {
    if (!t.dueDate || t.status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  }).length;

  const statCards = [
    {
      title: 'Total Tasks',
      value: total,
      icon: <ClipboardList className="w-5 h-5 text-secondary" />,
      colorClass: 'text-on-surface'
    },
    {
      title: 'Pending',
      value: pending,
      icon: <Clock className="w-5 h-5 text-secondary-fixed" />,
      colorClass: 'text-on-surface'
    },
    {
      title: 'In Progress',
      value: inProgress,
      icon: <Activity className="w-5 h-5 text-[#f59e0b]" />,
      colorClass: 'text-on-surface'
    },
    {
      title: 'Completed',
      value: completed,
      icon: <CheckCircle className="w-5 h-5 text-[#10b981]" />,
      colorClass: 'text-on-surface'
    },
    {
      title: 'Overdue',
      value: overdue,
      icon: <AlertTriangle className="w-5 h-5 text-[#f43f5e]" />,
      colorClass: overdue > 0 ? 'text-[#ff6b8b] font-bold' : 'text-on-surface',
      highlight: overdue > 0
    }
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
      {statCards.map((stat, idx) => (
        <div 
          key={idx} 
          className={`glass-panel rounded-xl p-6 flex flex-col gap-2 relative overflow-hidden transition-all duration-300 ${
            stat.highlight ? 'border-[#f43f5e]/40 bg-[#f43f5e]/5' : ''
          } ${idx === 4 ? 'col-span-2 md:col-span-1' : ''}`}
        >
          <div className="flex items-center justify-between z-10">
            <span className="font-sans text-label-md text-on-surface-variant font-medium">{stat.title}</span>
            {stat.icon}
          </div>
          <span className={`font-sans text-display text-[28px] leading-none z-10 ${stat.colorClass}`}>
            {stat.value}
          </span>
          {/* Subtle background glow for highlighting */}
          {stat.highlight && (
            <div className="absolute -right-6 -bottom-6 w-16 h-16 bg-[#f43f5e]/10 rounded-full blur-xl pointer-events-none" />
          )}
        </div>
      ))}
    </section>
  );
};

export default Stats;
