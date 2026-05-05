import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFirestore } from '../hooks/useFirestore';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  color: string;
}

export default function VirtualTrading() {
  const { user, userProfile } = useAuth();
  const { data: portfolio, add: addInvestment, remove: removeInvestment } = useFirestore<any>('investments');
  const { add: addTrade } = useFirestore<any>('trades');

  const [stocks, setStocks] = useState<Stock[]>([
    { symbol: 'AAPL', name: 'Apple Inc.', price: 185.92, change: 1.2, color: '#000' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.56, change: -0.5, color: '#4285F4' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 398.24, change: 0.8, color: '#00A4EF' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 174.42, change: 2.1, color: '#FF9900' },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 188.14, change: -3.4, color: '#E81010' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 726.12, change: 4.2, color: '#76B900' },
  ]);

  // Simulate price changes
  useEffect(() => {
    const timer = setInterval(() => {
      setStocks(prev => prev.map(s => {
        const changePercent = (Math.random() - 0.5) * 0.01;
        const newPrice = s.price * (1 + changePercent);
        return {
          ...s,
          price: parseFloat(newPrice.toFixed(2)),
          change: parseFloat((changePercent * 100).toFixed(2))
        };
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleBuy = async (stock: Stock) => {
    const quantity = 1;
    const cost = stock.price * quantity;

    if (userProfile.balance < cost) {
      toast.error('Insufficient virtual balance');
      return;
    }

    try {
      // Deduct from balance
      const newBalance = userProfile.balance - cost;
      await updateDoc(doc(db, 'users', user!.uid), { balance: newBalance });

      // Add to portfolio (simplification: just add as new entry)
      await addInvestment({
        symbol: stock.symbol,
        name: stock.name,
        shares: quantity,
        buyPrice: stock.price,
        date: new Date().toISOString()
      });

      // Record trade
      await addTrade({
        symbol: stock.symbol,
        type: 'buy',
        price: stock.price,
        quantity: quantity,
        date: new Date().toISOString()
      });

      toast.success(`Bought ${quantity} share of ${stock.symbol}`);
    } catch (error) {
      toast.error('Transaction failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Marketplace */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Activity size={24} className="text-indigo-600" /> Market Watch
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stocks.map(stock => (
                <div key={stock.symbol} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-indigo-200 transition-all">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900">{stock.symbol}</span>
                      <span className="text-xs text-slate-400 font-medium">{stock.name}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-slate-900">${stock.price.toLocaleString()}</span>
                      <span className={`text-xs font-bold ${stock.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {stock.change >= 0 ? '+' : ''}{stock.change}%
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleBuy(stock)}
                    className="p-3 bg-white text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl border border-indigo-100 shadow-sm transition-all"
                  >
                    <ShoppingCart size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <PieChart size={24} className="text-indigo-600" /> Your Portfolio
            </h3>
            <div className="space-y-4">
              {portfolio.length === 0 ? (
                <p className="text-center py-10 text-slate-400">Your portfolio is currently empty. Start trading!</p>
              ) : (
                portfolio.map((item: any) => {
                  const currentPrice = stocks.find(s => s.symbol === item.symbol)?.price || item.buyPrice;
                  const profit = (currentPrice - item.buyPrice) * item.shares;
                  return (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center font-bold text-slate-900 text-xs">
                          {item.symbol}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-400">{item.shares} shares @ ${item.buyPrice}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">${(currentPrice * item.shares).toLocaleString()}</p>
                        <p className={`text-xs font-bold ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {profit >= 0 ? '+' : ''}${profit.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl shadow-indigo-100">
            <p className="text-indigo-100 text-sm font-medium mb-1">Available Virtual Funds</p>
            <h3 className="text-3xl font-bold mb-6">${userProfile?.balance?.toLocaleString()}</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-indigo-100 uppercase tracking-wider">
                <span>Account Tier</span>
                <span>Platinum Trader</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-white rounded-full h-2 w-[75%]"></div>
              </div>
              <p className="text-[10px] text-indigo-200">Practice without risk and climb the leaderboard.</p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900 mb-4 uppercase text-xs tracking-widest text-slate-400">Trading Tips</h4>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="w-6 h-6 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                  1
                </div>
                <p className="text-sm text-slate-600"><span className="font-bold text-slate-900">Diversify</span> your portfolio to manage risk effectively.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-6 h-6 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                  2
                </div>
                <p className="text-sm text-slate-600">Buy low and <span className="font-bold text-slate-900">be patient</span>. Emotional trading is the enemy.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
