import React from 'react';
import { Calendar, Edit3, Trash2, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const { _id, title, description, priority, status, dueDate } = task;

  // Check if task is overdue
  const isOverdue = (() => {
    if (!dueDate || status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  })();

  const formatDueDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric' 
    });
  };

  const getPriorityBadgeClass = (p) => {
    switch (p) {
      case 'High':
        return 'neon-badge-high';
      case 'Medium':
        return 'neon-badge-medium';
      case 'Low':
        return 'neon-badge-low';
      default:
        return 'bg-white/5 text-on-surface border-white/10';
    }
  };

  return (
    <article className="glass-panel glass-panel-hover rounded-xl p-4 flex flex-col justify-between min-h-[220px] group relative overflow-hidden">
      <div>
        <div className="flex items-start justify-between mb-2">
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase font-sans ${getPriorityBadgeClass(priority)}`}>
            {priority}
          </span>
          {isOverdue && (
            <div className="flex items-center gap-1 text-[#ff6b8b] bg-[#f43f5e]/15 px-2 py-0.5 rounded border border-[#f43f5e]/30">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="font-sans text-[10px] font-bold uppercase tracking-wider">Overdue</span>
            </div>
          )}
        </div>

        <h3 className={`font-sans text-title-md text-on-surface mb-2 group-hover:text-secondary transition-colors line-clamp-1 ${
          status === 'Completed' ? 'line-through opacity-60' : ''
        }`}>
          {title}
        </h3>
        
        <p className={`font-sans text-body-md text-on-surface-variant line-clamp-3 mb-4 leading-relaxed ${
          status === 'Completed' ? 'opacity-50' : ''
        }`}>
          {description || <span className="italic opacity-30">No description provided</span>}
        </p>
      </div>

      <div className="pt-3 border-t border-white/5 flex items-center justify-between mt-auto">
        <div className={`flex items-center gap-1.5 ${
          isOverdue 
            ? 'text-[#ff6b8b]' 
            : status === 'Completed' 
              ? 'text-[#10b981]/70' 
              : 'text-on-surface-variant'
        }`}>
          <Calendar className="w-4 h-4" />
          <span className="font-sans text-label-sm">{formatDueDate(dueDate)}</span>
        </div>

        <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
          {/* Quick inline status update selector */}
          <div className="relative">
            <select
              value={status}
              onChange={(e) => onStatusChange(_id, e.target.value)}
              className="bg-[#1f1f21]/60 border border-white/10 text-on-surface text-xs rounded-lg py-1 pl-2 pr-6 hover:border-secondary/40 focus:border-secondary focus:ring-1 focus:ring-secondary/20 transition-all cursor-pointer appearance-none outline-none font-sans"
            >
              <option value="Pending" className="bg-[#131315] text-[#e4e2e4]">Pending</option>
              <option value="In Progress" className="bg-[#131315] text-[#fbbf24]">In Progress</option>
              <option value="Completed" className="bg-[#131315] text-[#34d399]">Completed</option>
            </select>
            {/* Custom arrow decoration */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-on-surface-variant">
              <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>

          <button
            onClick={() => onEdit(task)}
            title="Edit Task"
            className="p-1.5 rounded-lg glass-button-secondary text-on-surface-variant hover:text-secondary hover:bg-white/10 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => onDelete(_id)}
            title="Delete Task"
            className="p-1.5 rounded-lg glass-button-secondary text-on-surface-variant hover:text-[#f43f5e] hover:bg-[#f43f5e]/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
