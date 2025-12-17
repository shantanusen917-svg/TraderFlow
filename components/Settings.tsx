
import React from 'react';
import { AppSettings, SessionTimes } from '../types';
import { Settings as SettingsIcon, Save, Target, DollarSign, Clock, Layout } from 'lucide-react';

interface Props {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
}

const SettingsView: React.FC<Props> = ({ settings, setSettings }) => {
  const updateSetting = (field: keyof AppSettings, value: any) => {
    setSettings({ ...settings, [field]: value });
  };

  const updateTime = (session: keyof SessionTimes, value: string) => {
    setSettings({
      ...settings,
      sessionTimes: {
        ...settings.sessionTimes,
        [session]: value
      }
    });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
      <header>
        <h2 className="text-3xl font-extrabold tracking-tight">App Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Make TradeFlow truly yours.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Trading Targets */}
        <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
            <Target size={24} />
            <h3 className="text-xl font-bold">Goals & Capital</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Daily Profit Target</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">{settings.currency}</span>
                <input 
                  type="number"
                  value={settings.dailyTarget}
                  onChange={(e) => updateSetting('dailyTarget', parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 py-3 pl-10 pr-4 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Total Trading Capital</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">{settings.currency}</span>
                <input 
                  type="number"
                  value={settings.capital}
                  onChange={(e) => updateSetting('capital', parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 py-3 pl-10 pr-4 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Currency Symbol</label>
              <input 
                type="text"
                value={settings.currency}
                onChange={(e) => updateSetting('currency', e.target.value)}
                maxLength={3}
                className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
              />
            </div>
          </div>
        </section>

        {/* Session Timings */}
        <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-amber-500">
            <Clock size={24} />
            <h3 className="text-xl font-bold">Trading Sessions</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Morning Session</label>
              <input 
                type="text"
                value={settings.sessionTimes.morning}
                onChange={(e) => updateTime('morning', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Afternoon Session</label>
              <input 
                type="text"
                value={settings.sessionTimes.afternoon}
                onChange={(e) => updateTime('afternoon', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-500 mb-2 uppercase">Night Session</label>
              <input 
                type="text"
                value={settings.sessionTimes.night}
                onChange={(e) => updateTime('night', e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 font-bold outline-none"
              />
            </div>
          </div>
        </section>

        {/* Display Settings */}
        <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 md:col-span-2">
          <div className="flex items-center gap-3 text-emerald-500">
            <Layout size={24} />
            <h3 className="text-xl font-bold">Preferences</h3>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
            <div>
              <div className="font-bold">Demo Mode / Practice Mode</div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Toggle this if you're using a paper trading account.</p>
            </div>
            <button 
              onClick={() => updateSetting('demoMode', !settings.demoMode)}
              className={`w-14 h-8 rounded-full transition-colors relative ${settings.demoMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
              <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.demoMode ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>
        </section>
      </div>

      <div className="bg-indigo-600 p-6 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-indigo-500/20">
        <div className="text-center md:text-left">
          <h4 className="text-xl font-bold">All settings are auto-saved locally!</h4>
          <p className="opacity-90">Your data stays on your device for maximum privacy. 🛡️</p>
        </div>
        <button 
          onClick={() => alert('Settings confirmed! 🚀')}
          className="bg-white text-indigo-600 font-black px-10 py-4 rounded-2xl hover:bg-slate-50 transition-colors shadow-lg"
        >
          Sounds Good!
        </button>
      </div>
    </div>
  );
};

export default SettingsView;
