
import React, { useState, useEffect } from 'react';
import { Habit, HabitStatus, AIInsight } from './types';
import HabitCard from './components/HabitCard';
import { getHabitInsights, suggestHabitIdeas } from './services/gemini';

const App: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('zenhabits');
    return saved ? JSON.parse(saved) : [];
  });
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('');
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiGoal, setAiGoal] = useState('');
  const [suggestedIdeas, setSuggestedIdeas] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem('zenhabits', JSON.stringify(habits));
  }, [habits]);

  const addHabit = (title: string, desc: string) => {
    if (!title.trim()) return;
    const newHabit: Habit = {
      id: Date.now().toString(),
      title,
      description: desc || "Daily ritual",
      status: HabitStatus.PENDING,
      streak: 0,
      lastUpdated: new Date().toISOString()
    };
    setHabits([newHabit, ...habits]);
    setNewHabitTitle('');
    setNewHabitDesc('');
  };

  const updateHabitStatus = (id: string, status: HabitStatus) => {
    setHabits(habits.map(h => {
      if (h.id === id) {
        const isStreaking = status === HabitStatus.COMPLETED && h.status !== HabitStatus.COMPLETED;
        return { 
          ...h, 
          status, 
          streak: isStreaking ? h.streak + 1 : (status === HabitStatus.MISSED ? 0 : h.streak),
          lastUpdated: new Date().toISOString()
        };
      }
      return h;
    }));
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const handleFetchInsights = async () => {
    if (habits.length === 0) return;
    setIsLoadingAI(true);
    try {
      const data = await getHabitInsights(habits);
      setInsight(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleFetchSuggestions = async () => {
    if (!aiGoal.trim()) return;
    setIsLoadingAI(true);
    try {
      const ideas = await suggestHabitIdeas(aiGoal);
      setSuggestedIdeas(ideas);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const completedHabits = habits.filter(h => h.status === HabitStatus.COMPLETED);
  const pendingHabits = habits.filter(h => h.status === HabitStatus.PENDING);
  const missedHabits = habits.filter(h => h.status === HabitStatus.MISSED);

  return (
    <div className="min-h-screen pb-20 bg-[#f8f9fa]">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-emerald-950 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">ZH</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              ZenHabit
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleFetchInsights}
              disabled={isLoadingAI || habits.length === 0}
              className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-all disabled:opacity-30 border border-emerald-100"
            >
              <span>{isLoadingAI ? 'Analyzing...' : 'AI Insights'}</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 mt-10">
        
        {/* Quick Add Form - Minimal Command Bar Style */}
        <section className="bg-white p-5 rounded-2xl border border-slate-200 pro-shadow mb-12">
          <div className="flex flex-col md:flex-row gap-3">
            <input 
              type="text" 
              placeholder="What habit will you tackle today?" 
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              className="flex-[2] px-4 py-3 rounded-xl input-clean text-sm font-semibold placeholder:text-slate-400 outline-none"
            />
            <input 
              type="text" 
              placeholder="Context (e.g. 15 mins)" 
              value={newHabitDesc}
              onChange={(e) => setNewHabitDesc(e.target.value)}
              className="flex-[1] px-4 py-3 rounded-xl input-clean text-sm font-medium placeholder:text-slate-400 outline-none"
            />
            <button 
              onClick={() => addHabit(newHabitTitle, newHabitDesc)}
              className="px-8 py-3 bg-emerald-950 text-white font-bold uppercase tracking-wider text-[10px] rounded-xl hover:bg-emerald-900 transition-all active:scale-[0.98]"
            >
              Add Entry
            </button>
          </div>
        </section>

        {/* AI Briefing - Sophisticated Report Style */}
        {insight && (
          <div className="mb-12 bg-white rounded-2xl border border-emerald-100 p-8 shadow-sm animate-slide overflow-hidden relative">
            <div className="absolute top-0 right-0 w-1 h-full bg-emerald-600" />
            <div className="flex flex-col lg:flex-row gap-10">
              <div className="lg:w-2/3">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Behavioral Report</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 leading-snug mb-4">
                  {insight.advice}
                </h3>
                <p className="text-slate-500 italic text-sm">
                  &ldquo;{insight.motivationalQuote}&rdquo;
                </p>
              </div>
              <div className="lg:w-1/3 bg-slate-50 p-6 rounded-xl border border-slate-100">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Recommended Shifts</h4>
                <div className="space-y-3">
                  {insight.suggestions.map((s, idx) => (
                    <div key={idx} className="flex items-start space-x-3">
                      <span className="text-emerald-700 font-bold text-xs mt-0.5">{idx + 1}.</span>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button 
              onClick={() => setInsight(null)}
              className="absolute top-4 right-4 text-slate-300 hover:text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        )}

        {/* The Grid - Clean 3-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column: Triumphs */}
          <div>
            <div className="flex items-center space-x-2 mb-5 px-1">
              <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Triumphs</h2>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 rounded-md">{completedHabits.length}</span>
            </div>
            <div className="min-h-[400px]">
              {completedHabits.map(h => (
                <HabitCard key={h.id} habit={h} onUpdateStatus={updateHabitStatus} onDelete={deleteHabit} />
              ))}
              {completedHabits.length === 0 && (
                <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Awaiting Success</p>
                </div>
              )}
            </div>
          </div>

          {/* Column: The Queue */}
          <div>
            <div className="flex items-center space-x-2 mb-5 px-1">
              <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Active</h2>
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 rounded-md">{pendingHabits.length}</span>
            </div>
            <div className="min-h-[400px]">
              {pendingHabits.map(h => (
                <HabitCard key={h.id} habit={h} onUpdateStatus={updateHabitStatus} onDelete={deleteHabit} />
              ))}
              {pendingHabits.length === 0 && (
                <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Deck Clear</p>
                </div>
              )}
            </div>
          </div>

          {/* Column: Focus Area */}
          <div>
            <div className="flex items-center space-x-2 mb-5 px-1">
              <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Reset Required</h2>
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 rounded-md">{missedHabits.length}</span>
            </div>
            <div className="min-h-[400px]">
              {missedHabits.map(h => (
                <HabitCard key={h.id} habit={h} onUpdateStatus={updateHabitStatus} onDelete={deleteHabit} />
              ))}
              {missedHabits.length === 0 && (
                <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">No Friction</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Identity Architect - Professional Input Bar */}
        <section className="mt-24 max-w-2xl mx-auto text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Build a New Identity</h2>
          <p className="text-sm text-slate-500 mb-8">Type a goal, and we'll engineer the rituals required.</p>
          
          <div className="flex p-1.5 bg-white rounded-xl border border-slate-200 pro-shadow">
            <input 
              type="text" 
              placeholder="e.g. Become a consistent runner" 
              value={aiGoal}
              onChange={(e) => setAiGoal(e.target.value)}
              className="flex-1 px-5 py-3 text-sm font-semibold outline-none rounded-lg"
            />
            <button 
              onClick={handleFetchSuggestions}
              disabled={isLoadingAI || !aiGoal.trim()}
              className="px-6 py-3 bg-emerald-950 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-emerald-900 transition-all disabled:opacity-30"
            >
              {isLoadingAI ? '...' : 'Architect'}
            </button>
          </div>

          {suggestedIdeas.length > 0 && (
            <div className="mt-8 space-y-2 animate-slide">
              {suggestedIdeas.map((idea, idx) => (
                <div key={idx} className="group p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-left hover:border-emerald-200 transition-colors">
                  <span className="text-sm font-bold text-slate-700">{idea}</span>
                  <button 
                    onClick={() => addHabit(idea, "AI Optimized Ritual")}
                    className="w-8 h-8 flex items-center justify-center bg-slate-50 rounded-lg text-slate-400 hover:bg-emerald-600 hover:text-white transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-32 pb-12 text-center opacity-30">
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 italic">
          ZenHabit &bull; Deep Work &bull; Local Only &bull; Private
        </p>
      </footer>
    </div>
  );
};

export default App;
