import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-[#34d399]" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-[#ff6b8b]" />;
      default:
        return <Info className="w-5 h-5 text-secondary" />;
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case 'success':
        return 'border-[#10b981]/30 bg-[#10b981]/5';
      case 'error':
        return 'border-[#f43f5e]/30 bg-[#f43f5e]/5';
      default:
        return 'border-secondary/30 bg-secondary/5';
    }
  };

  return (
    <div className={`toast-enter fixed bottom-6 right-6 z-50 flex items-center gap-3 px-lg py-md border rounded-xl shadow-lg backdrop-blur-md glass-panel ${getBorderColor()}`}>
      {getIcon()}
      <p className="font-sans text-label-md text-on-surface select-none font-medium pr-2">
        {message}
      </p>
      <button 
        onClick={onClose}
        className="p-1 rounded-lg text-on-surface-variant hover:bg-white/5 hover:text-on-surface transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default Toast;
