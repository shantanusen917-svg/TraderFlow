
import React, { useMemo, useState } from 'react';
import { DayEntry, AppSettings } from '../types';
import { FileDown, Trash2, Calendar, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  entries: DayEntry[];
  deleteEntry: (id: string) => void;
  settings: AppSettings;
}

const HistoryView: React.FC<Props> = ({ entries, deleteEntry, settings }) => {
  const [filterMonth, setFilterMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const filteredEntries = useMemo(() => {
    return entries.filter(e => e.date.startsWith(filterMonth));
  }, [entries, filterMonth]);

  const monthlyStats = useMemo(() => {
    const totalProfit = filteredEntries.reduce((acc, e) => 
      acc + e.sessions.morning.profit + e.sessions.afternoon.profit + e.sessions.night.profit, 0);
    const totalLoss = filteredEntries.reduce((acc, e) => 
      acc + e.sessions.morning.loss + e.sessions.afternoon.loss + e.sessions.night.loss, 0);
    const net = totalProfit - totalLoss;
    const avg = filteredEntries.length > 0 ? net / filteredEntries.length : 0;
    
    return { net, totalProfit, totalLoss, avg };
  }, [filteredEntries]);

  const handleExportPDF = () => {
    window.print(); // Simple way to export PDF in browser
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 print:p-0">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Trading History</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Look back to leap forward.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <input 
              type="month" 
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="bg-transparent font-bold outline-none"
            />
          </div>
          <button 
            onClick={handleExportPDF}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
          >
            <FileDown size={20} />
          </button>
        </div>
      </header>

      {/* Monthly Summary Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Monthly P&L</div>
          <div className={`text-2xl font-black ${monthlyStats.net >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {settings.currency}{monthlyStats.net.toLocaleString()}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Average Daily</div>
          <div className="text-2xl font-black text-slate-800 dark:text-white">
            {settings.currency}{Math.round(monthlyStats.avg).toLocaleString()}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Active Days</div>
          <div className="text-2xl font-black text-slate-800 dark:text-white">
            {filteredEntries.length} Days
          </div>
        </div>
      </div>

      {/* Entries List */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">P&L</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Trades</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Goal</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right print:hidden">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                  No trades recorded for this month. Ready to make some moves?
                </td>
              </tr>
            ) : (
              filteredEntries.map(entry => {
                const totalProfit = entry.sessions.morning.profit + entry.sessions.afternoon.profit + entry.sessions.night.profit;
                const totalLoss = entry.sessions.morning.loss + entry.sessions.afternoon.loss + entry.sessions.night.loss;
                const net = totalProfit - totalLoss;
                const won = entry.sessions.morning.tradesWon + entry.sessions.afternoon.tradesWon + entry.sessions.night.tradesWon;
                const lost = entry.sessions.morning.tradesLost + entry.sessions.afternoon.tradesLost + entry.sessions.night.tradesLost;
                const goalMet = net >= entry.target;

                return (
                  <tr key={entry.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-200">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-slate-400" />
                        {new Date(entry.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                      </div>
                    </td>
                    <td className={`px-6 py-4 font-black ${net >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {net >= 0 ? '+' : ''}{settings.currency}{net.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-medium">
                      {won}W - {lost}L
                    </td>
                    <td className="px-6 py-4 text-center">
                      {goalMet ? (
                        <CheckCircle2 size={20} className="inline text-emerald-500" />
                      ) : (
                        <XCircle size={20} className="inline text-slate-200 dark:text-slate-800" />
                      )}
                    </td>
                    <td className="px-6 py-4 text-right print:hidden">
                      <button 
                        onClick={() => deleteEntry(entry.id)}
                        className="p-2 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryView;
