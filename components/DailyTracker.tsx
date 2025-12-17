
import React, { useState, useEffect } from 'react';
import { DayEntry, SessionData, Emotion, AppSettings } from '../types';
import { Save, Coffee, Sun, Moon, CheckCircle2, XCircle, Info } from 'lucide-react';

interface Props {
  addEntry: (entry: DayEntry) => void;
  settings: AppSettings;
  currentEntries: DayEntry[];
}

const initialSession: SessionData = {
  profit: 0,
  loss: 0,
  tradesWon: 0,
  tradesLost: 0,
  emotion: 'Disciplined',
  notes: ''
};

const DailyTracker: React.FC<Props> = ({ addEntry, settings, currentEntries }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sessions, setSessions] = useState<{ morning: SessionData; afternoon: SessionData; night: SessionData }>({
    morning: { ...initialSession },
    afternoon: { ...initialSession },
    night: { ...initialSession }
  });

  useEffect(() => {
    const existing = currentEntries.find(e => e.date === selectedDate);
    if (existing) {
      setSessions(existing.sessions);
    } else {
      setSessions({
        morning: { ...initialSession },
        afternoon: { ...initialSession },
        night: { ...initialSession }
      });
    }
  }, [selectedDate, currentEntries]);

  const updateSession = (type: keyof typeof sessions, field: keyof SessionData, value: any) => {
    setSessions(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    const entry: DayEntry = {
      id: selectedDate,
      date: selectedDate,
      target: settings.dailyTarget,
      sessions
    };
    addEntry(entry);
    alert('Progress saved! Great job keeping track. 🌟');
  };

  const calculateTotals = () => {
    const dailyProfit = sessions.morning.profit + sessions.afternoon.profit + sessions.night.profit;
    const dailyLoss = sessions.morning.loss + sessions.afternoon.loss + sessions.night.loss;
    const net = dailyProfit - dailyLoss;
    const won = sessions.morning.tradesWon + sessions.afternoon.tradesWon + sessions.night.tradesWon;
    const lost = sessions.morning.tradesLost + sessions.afternoon.tradesLost + sessions.night.tradesLost;
    return { dailyProfit, dailyLoss, net, won, lost };
  };

  const totals = calculateTotals();
  const goalMet = totals.net >= settings.dailyTarget;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Daily Tracker</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Consistency is what separates pros from amateurs.</p>
        </div>
        <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent font-bold outline-none px-2"
          />
          <button 
            onClick={handleSave}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all"
          >
            <Save size={18} />
            Save Day
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SessionCard 
          icon={<Coffee size={20} className="text-orange-500" />}
          title="Morning Session"
          time={settings.sessionTimes.morning}
          data={sessions.morning}
          onChange={(field, val) => updateSession('morning', field, val)}
          currency={settings.currency}
        />
        <SessionCard 
          icon={<Sun size={20} className="text-amber-500" />}
          title="Afternoon Session"
          time={settings.sessionTimes.afternoon}
          data={sessions.afternoon}
          onChange={(field, val) => updateSession('afternoon', field, val)}
          currency={settings.currency}
        />
        <SessionCard 
          icon={<Moon size={20} className="text-indigo-500" />}
          title="Night Session"
          time={settings.sessionTimes.night}
          data={sessions.night}
          onChange={(field, val) => updateSession('night', field, val)}
          currency={settings.currency}
        />
      </div>

      {/* Summary Footer */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-wrap justify-center md:justify-start gap-12">
          <div>
            <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Net Result</div>
            <div className={`text-3xl font-extrabold ${totals.net >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {totals.net >= 0 ? '+' : ''}{settings.currency}{totals.net.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Trades</div>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-white">
              {totals.won + totals.lost} <span className="text-sm text-slate-400 font-medium">({totals.won}W / {totals.lost}L)</span>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-start">
            <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Daily Goal</div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-extrabold">{settings.currency}{settings.dailyTarget}</span>
              {goalMet ? (
                <CheckCircle2 className="text-emerald-500" size={28} />
              ) : (
                <XCircle className="text-slate-300 dark:text-slate-700" size={28} />
              )}
            </div>
          </div>
        </div>

        <div className="w-full md:w-auto p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800">
           <div className="flex items-start gap-3 text-indigo-700 dark:text-indigo-300">
             <Info className="shrink-0 mt-0.5" size={20} />
             <div>
                <p className="font-bold">Daily Tip</p>
                <p className="text-sm opacity-90">Focus on the process, not just the money. Even a red day is a win if you followed your rules! 🏆</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

interface SessionCardProps {
  icon: React.ReactNode;
  title: string;
  time: string;
  data: SessionData;
  onChange: (field: keyof SessionData, value: any) => void;
  currency: string;
}

const SessionCard: React.FC<SessionCardProps> = ({ icon, title, time, data, onChange, currency }) => {
  const emotions: Emotion[] = ['Happy', 'Disciplined', 'Neutral', 'Stressed', 'Angry'];

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
            {icon}
          </div>
          <div>
            <h3 className="font-bold text-lg leading-tight">{title}</h3>
            <span className="text-xs text-slate-400 font-medium uppercase">{time}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Profit ({currency})</label>
          <input 
            type="number"
            value={data.profit || ''}
            onChange={(e) => onChange('profit', parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="0"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Loss ({currency})</label>
          <input 
            type="number"
            value={data.loss || ''}
            onChange={(e) => onChange('loss', parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold focus:ring-2 focus:ring-rose-500 outline-none text-rose-500"
            placeholder="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Won</label>
          <input 
            type="number"
            value={data.tradesWon || ''}
            onChange={(e) => onChange('tradesWon', parseInt(e.target.value) || 0)}
            className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
            placeholder="0"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Lost</label>
          <input 
            type="number"
            value={data.tradesLost || ''}
            onChange={(e) => onChange('tradesLost', parseInt(e.target.value) || 0)}
            className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
            placeholder="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Emotion</label>
        <div className="flex flex-wrap gap-2">
          {emotions.map(emo => (
            <button
              key={emo}
              onClick={() => onChange('emotion', emo)}
              className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all ${
                data.emotion === emo 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {emo}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Notes / Lesson</label>
        <textarea 
          value={data.notes}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder="What did you learn this session?"
          className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 min-h-[80px] text-sm resize-none outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
};

export default DailyTracker;
