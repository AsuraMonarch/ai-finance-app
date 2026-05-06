import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity, ShoppingCart, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  color: string;
  history: { value: number }[];
}

export default function VirtualTrading() {
  const { user, userProfile } = useAuth();
  const { data: portfolio, add: addInvestment } = useFirestore<any>('investments');
  const { add: addTrade } = useFirestore<any>('trades');

  const generateHistory = (basePrice: number) => {
    return Array.from({ length: 20 }, (_, i) => ({
      value: basePrice * (0.95 + Math.random() * 0.1)
    }));
  };

  const [stocks, setStocks] = useState<Stock[]>([
    { symbol: 'AAPL', name: 'Apple Inc.', price: 185.92, change: 1.2, color: '#6366f1', history: generateHistory(185.92) },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.56, change: -0.5, color: '#10b981', history: generateHistory(142.56) },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 398.24, change: 0.8, color: '#f59e0b', history: generateHistory(398.24) },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 174.42, change: 2.1, color: '#ec4899', history: generateHistory(174.42) },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 188.14, change: -3.4, color: '#ef4444', history: generateHistory(188.14) },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 726.12, change: 4.2, color: '#8b5cf6', history: generateHistory(726.12) },
  ]);

  // Simulate price changes
  useEffect(() => {
    const timer = setInterval(() => {
      setStocks(prev => prev.map(s => {
        const changePercent = (Math.random() - 0.5) * 0.01;
        const newPrice = s.price * (1 + changePercent);
        const newHistory = [...s.history.slice(1), { value: newPrice }];
        return {
          ...s,
          price: parseFloat(newPrice.toFixed(2)),
          change: parseFloat((changePercent * 100).toFixed(2)),
          history: newHistory
        };
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleBuy = async (stock: Stock) => {
    const quantity = 1;
    const cost = stock.price * quantity;

    if (!userProfile || userProfile.balance < cost) {
      toast.error('INSUFFICIENT LIQUIDITY');
      return;
    }

    try {
      const newBalance = userProfile.balance - cost;
      await updateDoc(doc(db, 'users', user!.uid), { balance: newBalance });

      await addInvestment({
        symbol: stock.symbol,
        name: stock.name,
        shares: quantity,
        buyPrice: stock.price,
        date: new Date().toISOString()
      });

      await addTrade({
        symbol: stock.symbol,
        type: 'buy',
        price: stock.price,
        quantity: quantity,
        date: new Date().toISOString()
      });

      toast.success(`ACQUISITION COMPLETE: ${stock.symbol}`);
    } catch (error) {
      toast.error('TRANSACTION PROTOCOL FAILURE');
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic font-display leading-[0.9]">Market Terminal</h2>
          <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40 mt-3">High-Frequency Virtual Liquidity Exchange</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Marketplace */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass p-10 rounded-[40px] shadow-2xl border border-transparent">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display flex items-center gap-3">
                <Activity size={24} className="text-indigo-500" /> Market Watch
              </h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Live Feed Active</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stocks.map(stock => (
                <motion.div 
                  layout
                  key={stock.symbol} 
                  className="p-8 glass rounded-[32px] border border-white/5 hover:border-indigo-500/30 transition-all group overflow-hidden relative"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl opacity-50" />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg font-black tracking-tighter uppercase italic text-indigo-500">{stock.symbol}</span>
                          <span className="text-[8px] font-black uppercase tracking-widest opacity-30">{stock.name}</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-black tracking-tighter">${stock.price.toLocaleString()}</span>
                          <span className={`text-[10px] font-black flex items-center gap-1 ${stock.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {stock.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {stock.change >= 0 ? '+' : ''}{stock.change}%
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleBuy(stock)}
                        className="w-14 h-14 glass border border-white/10 text-indigo-500 hover:bg-indigo-600 hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-xl group-hover:scale-110 active:scale-95"
                      >
                        <ShoppingCart size={24} />
                      </button>
                    </div>

                    <div className="h-20 w-full opacity-60 group-hover:opacity-100 transition-opacity">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stock.history}>
                          <defs>
                            <linearGradient id={`gradient-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={stock.change >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0.3}/>
                              <stop offset="95%" stopColor={stock.change >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke={stock.change >= 0 ? '#10b981' : '#ef4444'} 
                            strokeWidth={2}
                            fill={`url(#gradient-${stock.symbol})`} 
                            dot={false}
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass p-10 rounded-[40px] shadow-2xl border border-transparent">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black tracking-tighter uppercase italic font-display flex items-center gap-3">
                <PieChart size={24} className="text-indigo-500" /> Active Positions
              </h3>
            </div>
            
            <div className="space-y-4">
              {portfolio.length === 0 ? (
                <div className="p-20 text-center glass rounded-[32px] border border-dashed border-white/10">
                  <Activity size={48} className="mx-auto mb-6 opacity-10" />
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-30">No active positions in the network</p>
                </div>
              ) : (
                portfolio.map((item: any) => {
                  const currentPrice = stocks.find(s => s.symbol === item.symbol)?.price || item.buyPrice;
                  const profit = (currentPrice - item.buyPrice) * item.shares;
                  return (
                    <motion.div 
                      layout
                      key={item.id} 
                      className="flex items-center justify-between p-8 glass border border-white/5 rounded-[32px] hover:border-white/10 transition-all group"
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 glass border border-indigo-500/20 rounded-2xl flex items-center justify-center font-black text-indigo-500 text-sm italic group-hover:scale-110 transition-transform">
                          {item.symbol}
                        </div>
                        <div>
                          <p className="text-sm font-black uppercase tracking-tight">{item.name}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-40">{item.shares} UNITS @ ${item.buyPrice}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black tracking-tighter">${(currentPrice * item.shares).toLocaleString()}</p>
                        <p className={`text-[10px] font-black uppercase tracking-widest flex items-center justify-end gap-1 ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {profit >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                          {profit >= 0 ? '+' : ''}${profit.toLocaleString()}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-indigo-600 p-10 rounded-[40px] text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[80px] -mr-32 -mt-32" />
            
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-4">Total Virtual Liquidity</p>
            <h3 className="text-4xl font-black tracking-tighter mb-10 italic">${userProfile?.balance?.toLocaleString()}</h3>
            
            <div className="space-y-6 relative z-10">
              <div>
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest mb-3 opacity-60">
                  <span>Protocol Reputation</span>
                  <span>75% Efficiency</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 p-0.5">
                  <div className="bg-white rounded-full h-0.5 w-[75%] shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 glass-light rounded-2xl border border-white/5">
                <Zap size={16} className="text-amber-300" />
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80 leading-relaxed">System allows for risk-free tactical simulations.</p>
              </div>
            </div>
          </motion.div>

          <div className="glass p-10 rounded-[40px] shadow-2xl border border-transparent">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-10">Strategic Directives</h4>
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="w-10 h-10 glass border border-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center shrink-0 font-black italic">
                  01
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-tight text-white mb-1">DIVERSIFICATION</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 leading-relaxed">Hedge risks by spreading capital across multiple sectors.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-10 h-10 glass border border-indigo-500/20 text-indigo-500 rounded-xl flex items-center justify-center shrink-0 font-black italic">
                  02
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-tight text-white mb-1">DISCIPLINE</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 leading-relaxed">Emotional volatility is the primary cause of capital erosion.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
