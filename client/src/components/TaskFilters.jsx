import React from 'react';
import { ArrowUpDown } from 'lucide-react';

const TaskFilters = ({ filters, setFilters, sort, setSort }) => {
  const statusOptions = ['All', 'Pending', 'In Progress', 'Completed'];
  const priorityOptions = ['All', 'Low', 'Medium', 'High'];

  const handleStatusClick = (status) => {
    setFilters(prev => ({
      ...prev,
      status: status === 'All' ? '' : status
    }));
  };

  const handlePriorityClick = (priority) => {
    setFilters(prev => ({
      ...prev,
      priority: priority === 'All' ? '' : priority
    }));
  };

  const currentStatus = filters.status || 'All';
  const currentPriority = filters.priority || 'All';

  return (
    <section className="glass-panel rounded-xl p-2 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      {/* Status Pills */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-sans text-[11px] uppercase tracking-wider text-on-surface-variant/80 ml-2 mr-1">Status:</span>
        {statusOptions.map(opt => {
          const isActive = currentStatus === opt;
          return (
            <button
              key={opt}
              onClick={() => handleStatusClick(opt)}
              className={`px-4 py-1 rounded-full font-sans text-label-sm font-medium transition-all ${
                isActive
                  ? 'bg-secondary/20 text-secondary border border-secondary/50 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                  : 'bg-white/5 text-on-surface-variant border border-white/5 hover:bg-white/10 hover:text-on-surface'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Priority & Sorting */}
      <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
        {/* Priority Pills */}
        <div className="flex items-center gap-1.5">
          <span className="font-sans text-[11px] uppercase tracking-wider text-on-surface-variant/80 mr-1">Priority:</span>
          {priorityOptions.map(opt => {
            const isActive = currentPriority === opt;
            
            let colorBorderClass = 'border-white/5 hover:bg-white/10 hover:text-on-surface text-on-surface-variant';
            if (isActive) {
              if (opt === 'High') colorBorderClass = 'bg-[#f43f5e]/15 text-[#ff6b8b] border-[#f43f5e]/50';
              else if (opt === 'Medium') colorBorderClass = 'bg-[#f59e0b]/15 text-[#fbbf24] border-[#f59e0b]/50';
              else if (opt === 'Low') colorBorderClass = 'bg-[#10b981]/15 text-[#34d399] border-[#10b981]/50';
              else colorBorderClass = 'bg-secondary/20 text-secondary border border-secondary/50';
            }

            return (
              <button
                key={opt}
                onClick={() => handlePriorityClick(opt)}
                className={`px-3 py-1 rounded font-sans text-label-sm font-medium transition-all border ${colorBorderClass}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div className="h-6 w-px bg-white/10 hidden md:block"></div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-on-surface-variant" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-[#1f1f21]/60 border border-white/10 text-on-surface text-xs rounded-lg py-1 px-3 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/25 transition-all cursor-pointer font-sans"
          >
            <option value="dueDate">Sort by: Due Date</option>
            <option value="priority">Sort by: Priority</option>
            <option value="createdAt">Sort by: Date Created</option>
          </select>
        </div>
      </div>
    </section>
  );
};

export default TaskFilters;
