
import React from 'react';
import { Habit, HabitStatus } from '../types';

interface HabitCardProps {
  habit: Habit;
  onUpdateStatus: (id: string, status: HabitStatus) => void;
  onDelete: (id: string) => void;
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, onUpdateStatus, onDelete }) => {
  const getStyle = () => {
    switch (habit.status) {
      case HabitStatus.COMPLETED: 
        return {
          container: 'bg-white border-emerald-100',
          accent: 'bg-emerald-600',
          text: 'text-emerald-950',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-100'
        };
      case HabitStatus.MISSED: 
        return {
          container: 'bg-white border-slate-200',
          accent: 'bg-slate-400',
          text: 'text-slate-900',
          badge: 'bg-slate-50 text-slate-500 border-slate-100'
        };
      default: 
        return {
          container: 'bg-white border-slate-200',
          accent: 'bg-amber-500',
          text: 'text-slate-900',
          badge: 'bg-slate-50 text-slate-600 border-slate-100'
        };
    }
  };

  const styles = getStyle();

  return (
    <div className={`group relative p-5 rounded-xl border shadow-sm transition-all duration-200 card-shadow mb-4 animate-slide ${styles.container}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className={`font-bold text-base tracking-tight leading-tight ${styles.text}`}>
            {habit.title}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {habit.description}
          </p>
        </div>
        <button 
          onClick={() => onDelete(habit.id)}
          className="text-slate-300 hover:text-slate-900 transition-colors opacity-0 group-hover:opacity-100 p-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex items-center space-x-2 mt-4">
        <span className={`text-[9px] uppercase tracking-widest font-extrabold px-2 py-0.5 rounded border ${styles.badge}`}>
          {habit.streak} DAY STREAK
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5 mt-5">
        <button
          onClick={() => onUpdateStatus(habit.id, HabitStatus.COMPLETED)}
          className={`px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${
            habit.status === HabitStatus.COMPLETED 
            ? 'bg-emerald-700 text-white' 
            : 'bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
          }`}
        >
          Done
        </button>
        <button
          onClick={() => onUpdateStatus(habit.id, HabitStatus.PENDING)}
          className={`px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${
            habit.status === HabitStatus.PENDING 
            ? 'bg-amber-500 text-white' 
            : 'bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700'
          }`}
        >
          Hold
        </button>
        <button
          onClick={() => onUpdateStatus(habit.id, HabitStatus.MISSED)}
          className={`px-2 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${
            habit.status === HabitStatus.MISSED 
            ? 'bg-slate-900 text-white' 
            : 'bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-700'
          }`}
        >
          Miss
        </button>
      </div>
    </div>
  );
};

export default HabitCard;
