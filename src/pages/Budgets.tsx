import { useState } from 'react';
import { PieChart, Plus, Target, AlertTriangle, TrendingUp, ArrowRight, Trash2 } from 'lucide-react';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface Budget {
  id: string;
  category: string;
  amount: number;
  period: string;
}

interface Transaction {
  category: string;
  amount: number;
  type: string;
}

export default function Budgets() {
  const { data: budgets, add, remove } = useFirestore<Budget>('budgets');
  const { data: transactions } = useFirestore<Transaction>('transactions');
  const [showAdd, setShowAdd] = useState(false);
  const [newBudget, setNewBudget] = useState({ category: 'Entertainment', amount: '', period: 'monthly' });

  const categories = [
    'Groceries', 'Rent', 'Entertainment', 'Subscription', 'Transport', 
    'Health', 'Utilities', 'Food', 'Shopping', 'Other'
  ];

  const getExpensesForCategory = (category: string) => {
    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBudget.amount) return;

    await add({
      category: newBudget.category,
      amount: Number(newBudget.amount),
      period: newBudget.period
    });

    toast.success(`Budget for ${newBudget.category} set!`);
    setShowAdd(false);
    setNewBudget({ category: 'Entertainment', amount: '', period: 'monthly' });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Budget Tracking</h2>
          <p className="text-slate-500">Set limits and stick to your financial goals.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs"
        >
          <Plus size={20} /> Set New Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {budgets.length === 0 ? (
          <div className="col-span-full bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 text-center flex flex-col items-center justify-center">
            <PieChart size={64} className="text-slate-200 mb-6" />
            <p className="text-slate-400 font-medium italic">No budgets set yet. Start by defining your spending limits.</p>
          </div>
        ) : budgets.map(budget => {
          const spent = getExpensesForCategory(budget.category);
          const percent = Math.min((spent / budget.amount) * 100, 100);
          const isOver = spent > budget.amount;

          return (
            <motion.div 
              layout
              key={budget.id}
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group"
            >
              {isOver && (
                <div className="absolute top-0 right-0 p-2 bg-rose-500 text-white rotate-45 translate-x-3 -translate-y-3 px-10">
                  <span className="text-[8px] font-black uppercase tracking-widest">Over Limit</span>
                </div>
              )}
              
              <div className="flex items-center justify-between mb-6">
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">{budget.category}</h4>
                  <p className="text-xs text-slate-400 capitalize">{budget.period}</p>
                </div>
                <button onClick={() => remove(budget.id)} className="text-slate-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Spent</p>
                    <p className={`text-2xl font-black ${isOver ? 'text-rose-600' : 'text-slate-900'}`}>${spent.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Budget</p>
                    <p className="text-lg font-bold text-slate-600">${budget.amount.toLocaleString()}</p>
                  </div>
                </div>

                <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    className={`h-full rounded-full ${isOver ? 'bg-rose-500' : 'bg-indigo-500'}`}
                  />
                </div>

                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  {isOver ? (
                    <><AlertTriangle size={10} className="text-rose-500" /> You are ${Math.abs(budget.amount - spent).toLocaleString()} over budget</>
                  ) : (
                    <><Target size={10} className="text-emerald-500" /> ${(budget.amount - spent).toLocaleString()} remaining this month</>
                  )}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {showAdd && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdd(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl z-[70] p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-8">Set Up Goal</h3>
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Category</label>
                  <select
                    value={newBudget.category}
                    onChange={(e) => setNewBudget(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max Budget (USD)</label>
                  <input
                    type="number"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="e.g. 500"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 text-xl font-black focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                >
                  Confirm Budget <ArrowRight size={18} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
