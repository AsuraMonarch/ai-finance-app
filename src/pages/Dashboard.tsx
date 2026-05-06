import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp, AlertCircle, Newspaper, PieChart as PieChartIcon, ShieldAlert } from 'lucide-react';
import { useFirestore } from '../hooks/useFirestore';
import { useAlerts } from '../hooks/useAlerts';
import { motion } from 'motion/react';
import { Transaction } from '../types';

export default function Dashboard() {
  const { data: transactionsData, loading: tLoading } = useFirestore<Transaction>('transactions');
  const { alerts } = useAlerts();
  const [news, setNews] = useState<any[]>([]);

  const unreadAlerts = alerts.filter(a => !a.isRead);

  const demoTransactions: Transaction[] = [
    { id: 'demo1', userId: 'demo', type: 'expense', category: 'Rent', amount: 1200, date: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'demo2', userId: 'demo', type: 'expense', category: 'Groceries', amount: 450, date: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: 'demo3', userId: 'demo', type: 'expense', category: 'Entertainment', amount: 200, date: new Date().toISOString() },
    { id: 'demo4', userId: 'demo', type: 'income', category: 'Salary', amount: 5000, date: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: 'demo5', userId: 'demo', type: 'expense', category: 'Utilities', amount: 150, date: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: 'demo6', userId: 'demo', type: 'income', category: 'Freelance', amount: 1200, date: new Date(Date.now() - 86400000 * 4).toISOString() },
  ];

  const transactions = transactionsData && transactionsData.length > 0 ? transactionsData : demoTransactions;

  useEffect(() => {
    fetch('/api/news')
      .then(res => res.json())
      .then(setNews)
      .catch(console.error);
  }, []);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  // Process data for charts
  const expensesOnly = transactions.filter(t => t.type === 'expense');
  const targetData = expensesOnly.length > 0 ? expensesOnly : transactions;

  const categoriesMap = targetData.reduce((acc: any, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const pieData = Object.keys(categoriesMap).map(name => ({
    name: name.toUpperCase(),
    value: categoriesMap[name]
  }));

  // Prepare monthly bar chart data
  const monthlyData = transactions.reduce((acc: any, t) => {
    const month = new Date(t.date).toLocaleDateString('en-US', { month: 'short' });
    if (!acc[month]) acc[month] = { month, income: 0, expense: 0 };
    acc[month][t.type] += t.amount;
    return acc;
  }, {});

  const barData = Object.values(monthlyData);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-12 pb-20">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -5, scale: 1.02 }} 
          className="relative overflow-hidden p-8 rounded-[40px] shadow-2xl glass border border-transparent transition-all"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="flex items-center justify-between mb-8">
            <div className="p-4 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/20">
              <DollarSign size={28} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Liquidity Status</span>
          </div>
          <h3 className="text-4xl font-black tracking-tighter">${balance.toLocaleString()}</h3>
          <p className="text-xs uppercase font-black tracking-widest mt-2 opacity-40">Net Operating Capital</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -5, scale: 1.02 }} 
          className="relative overflow-hidden p-8 rounded-[40px] shadow-2xl glass border border-transparent transition-all"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="flex items-center justify-between mb-8">
            <div className="p-4 bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-500/20">
              <ArrowUpRight size={28} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Revenue Inflow</span>
          </div>
          <h3 className="text-4xl font-black tracking-tighter">${totalIncome.toLocaleString()}</h3>
          <p className="text-xs uppercase font-black tracking-widest mt-2 opacity-40">Total Acquisition</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -5, scale: 1.02 }} 
          className="relative overflow-hidden p-8 rounded-[40px] shadow-2xl glass border border-transparent transition-all"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="flex items-center justify-between mb-8">
            <div className="p-4 bg-rose-500 text-white rounded-2xl shadow-lg shadow-rose-500/20">
              <ArrowDownRight size={28} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Operational Burn</span>
          </div>
          <h3 className="text-4xl font-black tracking-tighter">${totalExpenses.toLocaleString()}</h3>
          <p className="text-xs uppercase font-black tracking-widest mt-2 opacity-40">Settlement Volume</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-6 gap-8">
        {/* Spending Category chart */}
        <div className="lg:col-span-2 p-10 rounded-[40px] glass shadow-2xl relative overflow-hidden border border-transparent">
          <div className="relative z-10 w-full h-full flex flex-col">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display">Allocation</h3>
              <PieChartIcon size={20} className="opacity-20" />
            </div>
            
            <div className="flex-1 min-h-[300px] w-full items-center justify-center flex">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                      isAnimationActive={true}
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#0f172a',
                        borderRadius: '20px', 
                        border: 'none', 
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                        padding: '15px 25px',
                        color: '#fff'
                      }} 
                      itemStyle={{ color: '#fff', fontSize: '10px', textTransform: 'uppercase', fontWeight: 900 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center opacity-20">
                  <PieChartIcon size={64} className="mx-auto mb-6" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No Sector Data</p>
                </div>
              )}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3">
              {pieData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3 group">
                  <div className="w-2 h-2 rounded-full shadow-lg" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-[8px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global Cash Flow (Bar Chart) */}
        <div className="lg:col-span-4 p-10 rounded-[40px] glass shadow-2xl border border-transparent">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display">Capital Velocity</h3>
            <TrendingUp size={20} className="opacity-20" />
          </div>
          
          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 900, opacity: 0.3 }}
                />
                <YAxis 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 900, opacity: 0.3 }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{ 
                    backgroundColor: '#0f172a',
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                    padding: '15px 25px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="income" name="INFLOW" fill="#10b981" radius={[10, 10, 0, 0]} barSize={20} />
                <Bar dataKey="expense" name="OUTFLOW" fill="#ef4444" radius={[10, 10, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Protocol Alerts */}
        <div className="p-10 rounded-[40px] glass shadow-2xl border border-transparent">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <ShieldAlert size={24} className="text-rose-500" />
              <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display">System Integrity</h3>
            </div>
            <span className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black uppercase tracking-widest opacity-40">{unreadAlerts.length} Active Alerts</span>
          </div>
          <div className="space-y-4">
             {unreadAlerts.length === 0 ? (
               <div className="text-center py-20 opacity-20 border border-dashed border-white/10 rounded-[32px]">
                 <p className="text-xs font-black uppercase tracking-widest">Protocol Nominal - No Breaches Detected</p>
               </div>
             ) : unreadAlerts.slice(0, 3).map(alert => (
               <motion.div 
                 key={alert.id} 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className={`p-6 rounded-[32px] border transition-all ${
                   alert.severity === 'high' ? 'bg-rose-500/5 border-rose-500/20' : 'bg-amber-500/5 border-amber-500/20'
                 }`}
               >
                 <div className="flex items-center gap-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      alert.severity === 'high' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'
                    }`}>
                      <AlertCircle size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-40">{alert.type} protocol breach</p>
                      <p className="text-sm font-black uppercase tracking-tight truncate">{alert.message}</p>
                    </div>
                 </div>
               </motion.div>
             ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="p-10 rounded-[40px] glass shadow-2xl border border-transparent">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display">Recent Flow</h3>
            <span className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black uppercase tracking-widest opacity-40">Live Logs</span>
          </div>
          <div className="space-y-4">
            {tLoading ? (
              <p className="text-center opacity-30 py-20 font-black uppercase tracking-widest text-xs">Synchronizing Pulse...</p>
            ) : recentTransactions.length === 0 ? (
              <div className="text-center py-20 opacity-20">
                <AlertCircle size={48} className="mx-auto mb-4" />
                <p className="font-black uppercase tracking-widest text-xs">No Records Found</p>
              </div>
            ) : recentTransactions.map((t) => (
              <motion.div 
                key={t.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-6 rounded-3xl border border-white/5 hover:bg-white/5 transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-2xl shadow-lg flex items-center justify-center transition-transform group-hover:scale-110 ${t.type === 'income' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                    {t.type === 'income' ? <ArrowUpRight size={22} /> : <ArrowDownRight size={22} />}
                  </div>
                  <div>
                    <p className="text-sm font-black uppercase tracking-tight">{t.category}</p>
                    <p className="text-[10px] font-medium opacity-40 uppercase tracking-widest">{new Date(t.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xl font-black tracking-tighter ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Finance News Section */}
        <div className="p-10 rounded-[40px] glass shadow-2xl border border-transparent">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-3 bg-white/5 rounded-2xl">
              <Newspaper size={24} className="text-indigo-500" />
            </div>
            <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display">Intelligence</h3>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {news.slice(0, 3).map((item, idx) => (
              <motion.a 
                key={idx}
                href={item.url}
                whileHover={{ x: 10 }}
                className="p-8 rounded-[40px] border border-white/5 hover:bg-indigo-500/5 hover:border-indigo-500/20 transition-all flex flex-col group"
              >
                <div className="flex items-start justify-between gap-4">
                  <h4 className="text-lg font-black leading-tight group-hover:text-indigo-500 transition-colors uppercase tracking-tight line-clamp-2">{item.title}</h4>
                  <ArrowUpRight size={18} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-xs font-medium opacity-40 mt-4 line-clamp-2 leading-relaxed uppercase tracking-tight">{item.summary}</p>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
