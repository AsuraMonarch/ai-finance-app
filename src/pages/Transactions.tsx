import { useState } from 'react';
import { Plus, Search, Filter, Trash2, Calendar, Tag, ChevronDown, ListFilter, DollarSign, X, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  description: string;
}

export default function Transactions() {
  const { data: transactions, loading, add, remove } = useFirestore<Transaction>('transactions');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    type: 'all',
    category: 'all'
  });
  
  const [newTx, setNewTx] = useState({
    type: 'expense',
    category: 'Groceries',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = [
    'Groceries', 'Rent', 'Entertainment', 'Subscription', 'Transport', 
    'Health', 'Utilities', 'Salary', 'Investment', 'Freelance', 'Other'
  ];

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         t.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filters.type === 'all' || t.type === filters.type;
    const matchesCategory = filters.category === 'all' || t.category === filters.category;
    
    const txDate = new Date(t.date);
    const matchesStartDate = !filters.startDate || txDate >= new Date(filters.startDate);
    const matchesEndDate = !filters.endDate || txDate <= new Date(filters.endDate);
    
    return matchesSearch && matchesType && matchesCategory && matchesStartDate && matchesEndDate;
  });

  const resetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      type: 'all',
      category: 'all'
    });
    setSearchTerm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.amount || Number(newTx.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    await add({
      ...newTx,
      amount: Number(newTx.amount)
    });
    
    toast.success('Transaction added successfully');
    setShowAddModal(false);
    setNewTx({
      type: 'expense',
      category: 'Groceries',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase italic font-display">Ledger</h2>
          <p className="text-xs font-black uppercase tracking-[0.2em] opacity-40 mt-1">Transaction History & Analysis</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-6 py-3 rounded-2xl glass border flex flex-col items-end min-w-[160px]">
             <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Monthly Flow</span>
             <span className="text-xl font-black tracking-tighter text-emerald-500">+${transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="SEARCH RECORDS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-14 pl-14 pr-6 rounded-2xl glass border border-transparent focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-black uppercase tracking-widest text-[10px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-3 h-14 px-8 border rounded-2xl transition-all font-black uppercase tracking-widest text-[10px] ${
              showFilters || filters.type !== 'all' || filters.category !== 'all' || filters.startDate || filters.endDate
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                : 'glass border-transparent hover:border-slate-500/20'
            }`}
          >
            <Filter size={18} />
            <span>Filter</span>
            {(filters.type !== 'all' || filters.category !== 'all' || filters.startDate || filters.endDate) && (
              <span className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]"></span>
            )}
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-3 h-14 px-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl transition-all shadow-xl shadow-emerald-600/20 font-black uppercase tracking-widest text-[10px]"
          >
            <Plus size={18} />
            <span>New Entry</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0, scale: 0.95 }}
            animate={{ height: 'auto', opacity: 1, scale: 1 }}
            exit={{ height: 0, opacity: 0, scale: 0.95 }}
            className="overflow-hidden mb-8"
          >
            <div className="glass p-10 rounded-[40px] border shadow-2xl grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Type Classification</label>
                <div className="flex p-1.5 bg-slate-500/5 rounded-xl border border-white/5">
                  {['all', 'income', 'expense'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilters(prev => ({ ...prev, type: t as any }))}
                      className={`flex-1 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        filters.type === t ? 'bg-indigo-600 text-white shadow-lg' : 'opacity-40 hover:opacity-100'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Category Sector</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full bg-slate-500/5 border border-white/5 rounded-xl py-4 px-5 text-[10px] font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer"
                >
                  <option value="all">ALL SECTORS</option>
                  {categories.map(c => <option key={c} value={c} className="bg-[#020617] text-white">{c.toUpperCase()}</option>)}
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Lower Boundary (Date)</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full bg-slate-500/5 border border-white/10 rounded-xl py-4 px-5 text-[10px] font-black focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all dark:invert-0 grayscale invert"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Upper Boundary (Date)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full bg-slate-500/5 border border-white/10 rounded-xl py-4 px-5 text-[10px] font-black focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all dark:invert-0 grayscale invert"
                  />
                  {(filters.startDate || filters.endDate || filters.type !== 'all' || filters.category !== 'all') && (
                    <button 
                      onClick={resetFilters}
                      className="p-4 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-all shadow-lg"
                      title="RESET FILTERS"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass rounded-[40px] border shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-widest opacity-40">Timeline</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-widest opacity-40">Sector / Info</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-widest opacity-40 text-left">Classification</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-widest opacity-40 text-right">Volume (USD)</th>
                <th className="px-10 py-8 text-[10px] font-black uppercase tracking-widest opacity-40 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-10 py-24 text-center">
                    <span className="font-black uppercase tracking-widest text-[10px] opacity-20">Synchronizing Ledger...</span>
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-24 text-center">
                    <div className="opacity-20 flex flex-col items-center gap-4">
                      <AlertCircle size={48} />
                      <p className="font-black uppercase tracking-widest text-[10px]">No records match existing criteria</p>
                    </div>
                  </td>
                </tr>
              ) : filteredTransactions.map((t) => (
                <motion.tr 
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={t.id} 
                  className="group hover:bg-white/5 border-b border-white/5 transition-colors"
                >
                  <td className="px-10 py-8">
                    <p className="text-sm font-black tracking-tight">{new Date(t.date).toLocaleDateString()}</p>
                    <p className="text-[10px] font-medium opacity-30 mt-1 uppercase tracking-widest">{new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${t.type === 'income' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                        {t.type === 'income' ? <ArrowUpRight size={22} /> : <ArrowDownRight size={22} />}
                      </div>
                      <div>
                        <p className="text-sm font-black uppercase tracking-tight">{t.category}</p>
                        <p className="text-[10px] font-medium opacity-40 uppercase tracking-widest mt-1 truncate max-w-[200px]">{t.description || "NO NARRATIVE"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ring-1 ${
                      t.type === 'income' 
                        ? 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/30' 
                        : 'bg-rose-500/10 text-rose-500 ring-rose-500/30'
                    }`}>
                      {t.type}
                    </span>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <p className={`text-xl font-black tracking-tighter ${t.type === 'income' ? 'text-emerald-500' : ''}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </p>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button 
                      onClick={() => remove(t.id)}
                      className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                      title="Wipe record"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-[#020617]/80 backdrop-blur-2xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              className="relative w-full max-w-xl glass p-12 rounded-[50px] shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center justify-between mb-12">
                <div className="text-left">
                  <h3 className="text-3xl font-black tracking-tighter uppercase italic font-display">New Entry</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mt-1">Append data to ledger</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-4 rounded-3xl hover:bg-white/5 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8 text-left">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Direction</label>
                    <div className="flex p-1.5 bg-slate-500/5 rounded-2xl border border-white/5">
                      {['income', 'expense'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setNewTx(prev => ({ ...prev, type: t as any }))}
                          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            newTx.type === t 
                              ? (t === 'income' ? 'bg-emerald-500 text-white shadow-xl' : 'bg-rose-500 text-white shadow-xl') 
                              : 'opacity-40 hover:opacity-100'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Valuation (USD)</label>
                    <input 
                      type="number" 
                      required 
                      value={newTx.amount}
                      onChange={(e) => setNewTx(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-4 px-6 text-xl font-black tracking-tighter transition-all focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Allocation Sector</label>
                    <select 
                      required 
                      value={newTx.category}
                      onChange={(e) => setNewTx(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-5 px-6 font-black uppercase tracking-widest text-[10px] focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all cursor-pointer"
                    >
                      {categories.map(c => <option key={c} value={c} className="bg-[#020617] text-white">{c.toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Timeline</label>
                    <input 
                      type="date"
                      value={newTx.date}
                      onChange={(e) => setNewTx(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-5 px-6 font-black text-[10px] focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all grayscale invert dark:invert-0"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Metadata / Info</label>
                  <input 
                    type="text" 
                    value={newTx.description}
                    onChange={(e) => setNewTx(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-5 px-6 font-black uppercase tracking-widest text-[10px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all"
                    placeholder="ENTER TRANSACTION NARRATIVE..."
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[32px] font-black uppercase tracking-widest text-xs transition-all shadow-[0_20px_60px_rgba(79,70,229,0.4)] mt-8"
                >
                  Commit Entry to Ledger
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
