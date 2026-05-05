import { 
  LayoutDashboard, 
  Wallet, 
  PieChart, 
  TrendingUp, 
  MessageSquare, 
  Users, 
  BookOpen, 
  Bot,
  LogOut,
  Menu,
  X,
  Bell,
  AlertCircle
} from 'lucide-react';
import { ReactNode, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster } from 'sonner';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AppLayout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { user, login, logout, userProfile } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Wallet },
    { id: 'budgets', label: 'Budgets', icon: PieChart },
    { id: 'investments', label: 'Investments', icon: TrendingUp },
    { id: 'trading', label: 'Virtual Trading', icon: TrendingUp },
    { id: 'forum', label: 'Community', icon: Users },
    { id: 'chat', label: 'Live Chat', icon: MessageSquare },
    { id: 'blog', label: 'Learn', icon: BookOpen },
    { id: 'advisor', label: 'AI Advisor', icon: Bot },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Toaster position="top-right" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center"
        >
          <div className="mb-6 inline-flex p-4 bg-indigo-100 rounded-2xl text-indigo-600">
            <TrendingUp size={48} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">FinSense AI</h1>
          <p className="text-slate-500 mb-8">Your intelligent partner for personal finance and investment growth.</p>
          
          {!isFirebaseConfigured ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-left">
              <div className="flex items-center gap-2 text-amber-700 mb-2">
                <AlertCircle size={18} />
                <span className="font-bold text-sm uppercase tracking-wider">Setup Required</span>
              </div>
              <p className="text-xs text-amber-600 leading-relaxed mb-4">
                Firebase is not configured yet. This app requires a Firebase database to store your financial data safely.
              </p>
              <div className="space-y-3">
                <div className="p-3 bg-white rounded-xl border border-amber-100 text-[10px]">
                  <p className="font-bold text-slate-900 mb-1">Method 1: Quick Setup</p>
                  <p className="text-slate-500">Ask the AI agent to <code className="bg-slate-50 px-1 font-mono text-indigo-600">set_up_firebase</code></p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-amber-100 text-[10px]">
                  <p className="font-bold text-slate-900 mb-1">Method 2: Manual Config</p>
                  <p className="text-slate-500">Add <code className="bg-slate-50 px-1 font-mono">VITE_FIREBASE_API_KEY</code> etc. to your Secrets in settings.</p>
                </div>
              </div>
            </div>
          ) : (
            <button 
              onClick={login}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 mb-4"
            >
              Sign in with Google
            </button>
          )}

          <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-slate-400">
            <div className="flex flex-col items-center gap-1">
              <span className="font-bold text-slate-700">Real-time</span>
              <span>Tracking</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="font-bold text-slate-700">AI Powered</span>
              <span>Advice</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Toaster position="top-right" />
      
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200">
        <div className="p-6">
          <div className="flex items-center gap-2 text-indigo-600">
            <TrendingUp size={28} />
            <span className="text-xl font-bold text-slate-900">FinSense AI</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id 
                  ? 'bg-indigo-50 text-indigo-600' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3 mb-4">
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt={user.displayName || 'User'} 
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">{user.displayName}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{userProfile?.role || 'User'}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 transition-all"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        {/* Header */}
        <header className="bg-white border-bottom border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <Menu size={24} />
            </button>
            <span className="font-bold text-slate-900">FinSense</span>
          </div>

          <div className="hidden lg:block">
            <h2 className="text-lg font-semibold text-slate-900 capitalize">{activeTab}</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-xs text-slate-400">Virtual Balance</span>
              <span className="text-sm font-bold text-emerald-600">${userProfile?.balance?.toLocaleString() || '100,000'}</span>
            </div>
            <button className="p-2 text-slate-400 hover:text-slate-600 relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-white z-50 lg:hidden flex flex-col shadow-2xl"
            >
              <div className="p-6 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-2 text-indigo-600">
                  <TrendingUp size={24} />
                  <span className="text-lg font-bold text-slate-900">FinSense AI</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl text-base font-medium transition-all ${
                      activeTab === item.id 
                        ? 'bg-indigo-50 text-indigo-600' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon size={22} />
                    {item.label}
                  </button>
                ))}
              </nav>
              <div className="p-6 border-t border-slate-100">
                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-4 rounded-xl text-base font-medium text-rose-500 hover:bg-rose-50 transition-all font-bold"
                >
                  <LogOut size={22} />
                  Logout
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
