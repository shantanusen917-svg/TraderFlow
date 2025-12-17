
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { DayEntry, AppSettings } from '../types';
// Added AlertTriangle to the imports
import { Award, Zap, TrendingUp, TrendingDown, Target, AlertTriangle } from 'lucide-react';

interface Props {
  entries: DayEntry[];
  settings: AppSettings;
}

const Dashboard: React.FC<Props> = ({ entries, settings }) => {
  const stats = useMemo(() => {
    const totalProfit = entries.reduce((acc, e) => 
      acc + e.sessions.morning.profit + e.sessions.afternoon.profit + e.sessions.night.profit, 0);
    const totalLoss = entries.reduce((acc, e) => 
      acc + e.sessions.morning.loss + e.sessions.afternoon.loss + e.sessions.night.loss, 0);
    const netProfit = totalProfit - totalLoss;
    
    const won = entries.reduce((acc, e) => 
      acc + e.sessions.morning.tradesWon + e.sessions.afternoon.tradesWon + e.sessions.night.tradesWon, 0);
    const lost = entries.reduce((acc, e) => 
      acc + e.sessions.morning.tradesLost + e.sessions.afternoon.tradesLost + e.sessions.night.tradesLost, 0);
    const winRate = won + lost > 0 ? (won / (won + lost)) * 100 : 0;
    
    const goalsMet = entries.filter(e => {
      const dailyNet = (e.sessions.morning.profit + e.sessions.afternoon.profit + e.sessions.night.profit) - 
                       (e.sessions.morning.loss + e.sessions.afternoon.loss + e.sessions.night.loss);
      return dailyNet >= e.target;
    }).length;

    return { totalProfit, totalLoss, netProfit, won, lost, winRate, goalsMet };
  }, [entries]);

  const chartData = useMemo(() => {
    return [...entries].reverse().slice(-7).map(e => {
      const dailyNet = (e.sessions.morning.profit + e.sessions.afternoon.profit + e.sessions.night.profit) - 
                       (e.sessions.morning.loss + e.sessions.afternoon.loss + e.sessions.night.loss);
      return {
        name: new Date(e.date).toLocaleDateString('en-US', { weekday: 'short' }),
        profit: dailyNet
      };
    });
  }, [entries]);

  const sessionDistribution = useMemo(() => {
    const morning = entries.reduce((acc, e) => acc + e.sessions.morning.profit - e.sessions.morning.loss, 0);
    const afternoon = entries.reduce((acc, e) => acc + e.sessions.afternoon.profit - e.sessions.afternoon.loss, 0);
    const night = entries.reduce((acc, e) => acc + e.sessions.night.profit - e.sessions.night.loss, 0);
    
    return [
      { name: 'Morning', value: Math.max(0, morning), color: '#6366f1' },
      { name: 'Afternoon', value: Math.max(0, afternoon), color: '#8b5cf6' },
      { name: 'Night', value: Math.max(0, night), color: '#ec4899' }
    ];
  }, [entries]);

  const encouragement = useMemo(() => {
    if (entries.length === 0) return "Ready to start your trading journey? Let's go! 🚀";
    if (stats.netProfit > 0) return "You're doing great! Keep following your plan. 📈";
    if (stats.winRate > 60) return "Strong execution! Discipline is your superpower. 💎";
    return "Every master was once a disaster. Keep learning! 📚";
  }, [stats, entries]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome back, Trader! 👋</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">{encouragement}</p>
        </div>
        <div className="flex gap-2 bg-indigo-50 dark:bg-indigo-900/20 p-1.5 rounded-2xl border border-indigo-100 dark:border-indigo-800">
           <div className="px-4 py-2 bg-white dark:bg-slate-900 shadow-sm rounded-xl text-sm font-bold text-indigo-600 dark:text-indigo-400">
             Target: {settings.currency}{settings.dailyTarget}/day
           </div>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Net Profit" 
          value={`${settings.currency}${stats.netProfit.toLocaleString()}`} 
          icon={<Zap className="text-yellow-500" />} 
          trend={stats.netProfit >= 0 ? 'up' : 'down'}
        />
        <StatCard 
          title="Win Rate" 
          value={`${stats.winRate.toFixed(1)}%`} 
          icon={<Award className="text-indigo-500" />} 
        />
        <StatCard 
          title="Total Trades" 
          value={stats.won + stats.lost} 
          icon={<TrendingUp className="text-emerald-500" />} 
        />
        <StatCard 
          title="Goals Met" 
          value={`${stats.goalsMet} Days`} 
          icon={<Target className="text-rose-500" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daily Performance Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Recent Daily Performance</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="profit" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Session Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Session Success</h3>
          <div className="h-[300px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sessionDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sessionDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {sessionDistribution.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: s.color}}></div>
                  <span className="text-xs font-medium text-slate-500">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Risk Alert if needed */}
      {stats.totalLoss > stats.totalProfit * 0.5 && (
        <div className="bg-rose-50 border border-rose-100 dark:bg-rose-900/20 dark:border-rose-800 p-6 rounded-3xl flex items-start gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-500/30">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="text-rose-900 dark:text-rose-200 font-bold text-lg">Risk Alert: High Drawdown</h4>
            <p className="text-rose-700 dark:text-rose-300">Your losses are over 50% of your gains. It might be time to review your strategy or take a break from trading to recalibrate. Remember: preserving capital is rule #1!</p>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; trend?: 'up' | 'down' }> = ({ title, value, icon, trend }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
        {icon}
      </div>
      {trend && (
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10'}`}>
          {trend === 'up' ? <TrendingUp size={12} className="inline mr-1" /> : <TrendingDown size={12} className="inline mr-1" />}
          {trend === 'up' ? 'Positive' : 'Negative'}
        </span>
      )}
    </div>
    <div className="text-slate-500 dark:text-slate-400 text-sm font-semibold">{title}</div>
    <div className="text-2xl font-bold mt-1 tracking-tight">{value}</div>
  </div>
);

export default Dashboard;
