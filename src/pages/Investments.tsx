import { useState } from 'react';
import { TrendingUp, Plus, Search, Trash2, PieChart, Info, DollarSign, Wallet } from 'lucide-react';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface Investment {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  buyPrice: number;
  date: string;
}

export default function Investments() {
  const { data: investments, add, remove } = useFirestore<Investment>('investments');
  const [showAdd, setShowAdd] = useState(false);
  const [newInv, setNewInv] = useState({ symbol: '', name: '', shares: '', buyPrice: '' });

  const totalValue = investments.reduce((sum, inv) => sum + (inv.shares * inv.buyPrice), 0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInv.symbol || !newInv.shares || !newInv.buyPrice) return;

    await add({
      symbol: newInv.symbol.toUpperCase(),
      name: newInv.name || newInv.symbol.toUpperCase(),
      shares: Number(newInv.shares),
      buyPrice: Number(newInv.buyPrice),
      date: new Date().toISOString()
    });

    toast.success(`Position added for ${newInv.symbol}`);
    setShowAdd(false);
    setNewInv({ symbol: '', name: '', shares: '', buyPrice: '' });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Portfolio Tracking</h2>
            <button 
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs"
            >
              <Plus size={20} /> Add Asset
            </button>
          </div>

          <div className="space-y-4">
            {investments.length === 0 ? (
              <div className="bg-white p-20 rounded-[3rem] border border-slate-100 text-center flex flex-col items-center justify-center">
                <TrendingUp size={64} className="text-slate-100 mb-6" />
                <p className="text-slate-400 font-medium italic">No assets tracked yet. Track your real-world investments here.</p>
              </div>
            ) : (
              investments.map(inv => (
                <motion.div 
                  layout
                  key={inv.id}
                  className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-50 text-slate-900 rounded-2xl flex items-center justify-center font-black text-xs uppercase shadow-inner border border-slate-100">
                      {inv.symbol}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 uppercase tracking-tight">{inv.name}</h4>
                      <p className="text-xs text-slate-400 font-bold">{inv.shares} Shares @ ${inv.buyPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-12 text-right">
                    <div className="hidden sm:block">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Book Value</p>
                      <p className="text-lg font-black text-slate-900">${(inv.shares * inv.buyPrice).toLocaleString()}</p>
                    </div>
                    <button onClick={() => remove(inv.id)} className="p-2 text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/20 blur-3xl"></div>
            <div className="relative z-10">
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Portfolio Value</p>
              <h3 className="text-4xl font-black tracking-tighter mb-6">${totalValue.toLocaleString()}</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 border-t border-white/5 pt-4">
                  <span>Assets</span>
                  <span className="text-white">{investments.length} Positions</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <PieChart size={18} className="text-indigo-500" />
              <h4 className="font-black text-slate-900 text-xs uppercase tracking-widest">Allocation</h4>
            </div>
            <div className="space-y-3">
              {investments.slice(0, 4).map(inv => (
                <div key={inv.id} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-slate-500">{inv.symbol}</span>
                    <span className="text-slate-900">{Math.round(((inv.shares * inv.buyPrice) / totalValue) * 100) || 0}%</span>
                  </div>
                  <div className="h-1 bg-slate-50 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${((inv.shares * inv.buyPrice) / totalValue) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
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
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-3xl shadow-2xl z-[70] p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-8">Add Position</h3>
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ticker Symbol</label>
                    <input
                      type="text"
                      placeholder="e.g. AAPL"
                      value={newInv.symbol}
                      onChange={(e) => setNewInv(prev => ({ ...prev, symbol: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Apple Inc."
                      value={newInv.name}
                      onChange={(e) => setNewInv(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantity</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      step="any"
                      value={newInv.shares}
                      onChange={(e) => setNewInv(prev => ({ ...prev, shares: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Average Cost (USD)</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      step="any"
                      value={newInv.buyPrice}
                      onChange={(e) => setNewInv(prev => ({ ...prev, buyPrice: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl shadow-indigo-100"
                >
                  Track Position
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
