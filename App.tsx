
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Settings as SettingsIcon, 
  Sun, 
  Moon,
  TrendingUp,
  AlertTriangle,
  Award
} from 'lucide-react';
import { DayEntry, AppSettings, View } from './types';
import Dashboard from './components/Dashboard';
import DailyTracker from './components/DailyTracker';
import HistoryView from './components/History';
import SettingsView from './components/Settings';

const DEFAULT_SETTINGS: AppSettings = {
  dailyTarget: 500,
  sessionTimes: {
    morning: "11:30–12:30",
    afternoon: "16:30–17:30",
    night: "21:30–22:30"
  },
  demoMode: false,
  capital: 10000,
  currency: "₳"
};

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });
  
  const [entries, setEntries] = useState<DayEntry[]>(() => {
    const saved = localStorage.getItem('trading_entries');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('trading_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  useEffect(() => {
    localStorage.setItem('trading_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('trading_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const addOrUpdateEntry = (entry: DayEntry) => {
    setEntries(prev => {
      const exists = prev.findIndex(e => e.date === entry.date);
      if (exists > -1) {
        const updated = [...prev];
        updated[exists] = entry;
        return updated;
      }
      return [entry, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <TrendingUp size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">TradeFlow</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem active={activeView === 'daily'} onClick={() => setActiveView('daily')} icon={<PlusCircle size={20} />} label="Daily Tracker" />
          <NavItem active={activeView === 'history'} onClick={() => setActiveView('history')} icon={<History size={20} />} label="History" />
          <NavItem active={activeView === 'settings'} onClick={() => setActiveView('settings')} icon={<SettingsIcon size={20} />} label="Settings" />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-3 px-4 py-2 w-full text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          
          <div className="mt-6 text-xs text-slate-400 dark:text-slate-500 font-medium">
            Developed by Owner Shan
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingUp size={24} className="text-indigo-600" />
            <span className="text-xl font-bold">TradeFlow</span>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {settings.demoMode && (
            <div className="mb-6 bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 p-3 rounded-xl flex items-center gap-3 text-amber-800 dark:text-amber-200 text-sm">
              <AlertTriangle size={18} />
              <span>Demo Mode Active: These are practice trades only. Keep learning!</span>
            </div>
          )}

          {activeView === 'dashboard' && <Dashboard entries={entries} settings={settings} />}
          {activeView === 'daily' && <DailyTracker addEntry={addOrUpdateEntry} settings={settings} currentEntries={entries} />}
          {activeView === 'history' && <HistoryView entries={entries} deleteEntry={deleteEntry} settings={settings} />}
          {activeView === 'settings' && <SettingsView settings={settings} setSettings={setSettings} />}
        </div>

        {/* Footer for mobile */}
        <footer className="md:hidden p-4 text-center text-xs text-slate-500 border-t dark:border-slate-800 mt-auto">
          Developed by Owner Shan
        </footer>
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden flex justify-around items-center p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 sticky bottom-0">
        <MobileNavItem active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<LayoutDashboard size={20} />} />
        <MobileNavItem active={activeView === 'daily'} onClick={() => setActiveView('daily')} icon={<PlusCircle size={20} />} />
        <MobileNavItem active={activeView === 'history'} onClick={() => setActiveView('history')} icon={<History size={20} />} />
        <MobileNavItem active={activeView === 'settings'} onClick={() => setActiveView('settings')} icon={<SettingsIcon size={20} />} />
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-semibold transition-all duration-200 ${
      active 
        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' 
        : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
    }`}
  >
    {icon}
    {label}
  </button>
);

const MobileNavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode }> = ({ active, onClick, icon }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' 
        : 'text-slate-500 dark:text-slate-400'
    }`}
  >
    {icon}
  </button>
);

export default App;
