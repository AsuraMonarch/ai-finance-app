import { 
  LayoutDashboard, 
  Wallet, 
  PieChart, 
  Sun,
  Moon,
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
import { useTheme } from '../contexts/ThemeContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import NotificationCenter from './NotificationCenter';
import { useAlerts } from '../hooks/useAlerts';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AppLayout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { user, login, logout, userProfile, loginWithEmail, registerWithEmail, sendPasswordReset } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'google'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { alerts } = useAlerts();
  const unreadAlerts = alerts.filter(a => !a.isRead).length;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, name);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error("Please enter your email address first.");
      return;
    }
    try {
      await sendPasswordReset(email);
    } catch (err) {
      console.error(err);
    }
  };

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
      <div className={`min-h-screen transition-colors duration-500 flex flex-col items-center justify-center p-4 ${theme === 'dark' ? 'bg-[#020617]' : 'bg-slate-50'}`}>
        <Toaster position="top-right" theme={theme} />
        
        {/* Background Glows */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/20 rounded-full blur-[120px]"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className={`max-w-md w-full rounded-[40px] shadow-2xl p-10 text-center relative z-10 glass`}
        >
          <div className="mb-8 inline-flex p-5 bg-indigo-600 rounded-3xl text-white shadow-xl shadow-indigo-600/30">
            <TrendingUp size={48} />
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase mb-2">FinSense AI</h1>
          <p className="text-sm uppercase tracking-widest font-black opacity-40 mb-10">Intelligent Wealth Management</p>
          
          {!isFirebaseConfigured ? (
            <div className={`border rounded-[32px] p-6 mb-8 text-left ${theme === 'dark' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}>
              <div className="flex items-center gap-2 text-amber-500 mb-3">
                <AlertCircle size={20} />
                <span className="font-black text-xs uppercase tracking-wider">Initialization Required</span>
              </div>
              <p className="text-xs opacity-70 leading-relaxed mb-6">
                System heartbeat stable, but external database connection is missing. Configure Firebase to begin processing your financial data.
              </p>
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-white border-amber-100'}`}>
                  <p className="font-black text-[10px] uppercase tracking-widest mb-2">Auto-provisioning</p>
                  <p className="text-xs opacity-60">Ask the AI to conduct <code className="bg-indigo-50 dark:bg-slate-800 px-2 py-0.5 rounded text-indigo-600">set_up_firebase</code></p>
                </div>
                <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-white border-amber-100'}`}>
                  <p className="font-black text-[10px] uppercase tracking-widest mb-2">Manual Handshake</p>
                  <p className="text-xs opacity-60">Inject <code className="bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded">FIREBASE_CONFIG</code> into environment.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {authMode === 'google' ? (
                <>
                  <button 
                    onClick={login}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 px-8 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                  >
                    <Users size={20} />
                    Login with Identity
                  </button>
                  <button 
                    onClick={() => setAuthMode('login')}
                    className={`w-full font-black py-5 px-8 rounded-2xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs border ${
                      theme === 'dark' ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Use Email Credentials
                  </button>
                </>
              ) : (
                <form onSubmit={handleEmailAuth} className="space-y-5 text-left">
                  {authMode === 'register' && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-black opacity-40 uppercase tracking-widest px-1">Legal Name</label>
                      <input 
                        type="text" 
                        required 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`w-full border rounded-2xl py-4 px-5 focus:ring-4 outline-none transition-all ${
                          theme === 'dark' 
                            ? 'bg-slate-900 border-slate-700 focus:ring-indigo-500/20 focus:border-indigo-500' 
                            : 'bg-slate-50 border-slate-100 focus:ring-indigo-500/10 focus:border-indigo-500'
                        }`}
                        placeholder="John Doe"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black opacity-40 uppercase tracking-widest px-1">Digital Identity (Email)</label>
                    <input 
                      type="email" 
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full border rounded-2xl py-4 px-5 focus:ring-4 outline-none transition-all ${
                        theme === 'dark' 
                          ? 'bg-slate-900 border-slate-700 focus:ring-indigo-500/20 focus:border-indigo-500' 
                          : 'bg-slate-50 border-slate-100 focus:ring-indigo-500/10 focus:border-indigo-500'
                      }`}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black opacity-40 uppercase tracking-widest px-1">Access Key</label>
                    <input 
                      type="password" 
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full border rounded-2xl py-4 px-5 focus:ring-4 outline-none transition-all ${
                        theme === 'dark' 
                          ? 'bg-slate-900 border-slate-700 focus:ring-indigo-500/20 focus:border-indigo-500' 
                          : 'bg-slate-50 border-slate-100 focus:ring-indigo-500/10 focus:border-indigo-500'
                      }`}
                      placeholder="••••••••"
                    />
                    {authMode === 'login' && (
                      <button 
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[10px] font-black text-indigo-500 hover:underline px-1 py-1 block text-right w-full uppercase tracking-widest"
                      >
                        Recovery requested?
                      </button>
                    )}
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 px-8 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all uppercase tracking-widest text-xs"
                  >
                    {authMode === 'login' ? 'Grant Access' : 'Initialize Profile'}
                  </button>
                  <div className="flex flex-col gap-4 pt-4 text-center">
                    <button 
                      type="button"
                      onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                      className="text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 hover:text-indigo-500 transition-all underline underline-offset-4"
                    >
                      {authMode === 'login' ? "New operative? Create Profile" : "Existing operative? Authenticate"}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAuthMode('google')}
                      className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-60 transition-all"
                    >
                      Return to secure gateway
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="mt-12 flex items-center justify-between opacity-30">
            <div className="flex flex-col items-center gap-1 border-r border-current pr-8">
              <span className="font-black text-[10px] uppercase">Node Status</span>
              <span className="font-bold text-[8px]">ACTIVE</span>
            </div>
            <div className="flex flex-col items-center gap-1 pl-8">
              <span className="font-black text-[10px] uppercase">Encryption</span>
              <span className="font-bold text-[8px]">AES-256</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${theme === 'dark' ? 'bg-[#020617] text-white' : 'bg-slate-50 text-slate-900'}`}>
      <Toaster position="top-right" theme={theme} />
      
      {/* Sidebar Desktop */}
      <aside className={`hidden lg:flex flex-col w-64 border-r transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0b1120] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <TrendingUp size={24} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase">FinSense</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 uppercase tracking-wider ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                  : theme === 'dark' ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 space-y-4">
          <button 
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
              theme === 'dark' ? 'bg-slate-800 text-amber-400' : 'bg-slate-100 text-indigo-600'
            }`}
          >
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
          </button>

          <div className={`rounded-2xl p-4 flex items-center gap-3 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50 border border-slate-100'}`}>
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt={user.displayName || 'User'} 
              className="w-10 h-10 rounded-full border-2 border-white/20 shadow-sm"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{user.displayName}</p>
              <p className="text-[10px] uppercase font-black tracking-widest opacity-50">{userProfile?.role || 'User'}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-all uppercase tracking-widest"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        {/* Header */}
        <header className={`h-20 flex items-center justify-between px-4 lg:px-12 transition-colors duration-300 border-b shrink-0 ${
          theme === 'dark' ? 'bg-[#0b1120]/80 backdrop-blur-md border-slate-800' : 'bg-white/80 backdrop-blur-md border-slate-100'
        }`}>
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-500">
              <Menu size={24} />
            </button>
            <span className="font-black tracking-tighter uppercase text-lg">FinSense</span>
          </div>

          <div className="hidden lg:block">
            <h2 className="text-2xl font-black tracking-tighter uppercase">{activeTab}</h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] font-black tracking-widest uppercase opacity-40">Portfolio Balance</span>
              <span className="text-lg font-black text-emerald-500 tracking-tighter">${userProfile?.balance?.toLocaleString() || '100,000'}</span>
            </div>
            <button 
              onClick={() => setIsNotificationsOpen(true)}
              className="p-2 relative group"
            >
              <Bell size={20} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
              {unreadAlerts > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white ring-4 ring-rose-500/20"></span>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className={`flex-1 overflow-y-auto p-4 lg:p-12 transition-colors duration-300`}>
          <NotificationCenter isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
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
              className={`fixed inset-y-0 left-0 w-80 z-50 lg:hidden flex flex-col shadow-2xl transition-colors duration-300 ${
                theme === 'dark' ? 'bg-[#0b1120] border-r border-slate-800' : 'bg-white'
              }`}
            >
              <div className={`p-8 flex items-center justify-between border-b ${
                theme === 'dark' ? 'border-slate-800' : 'border-slate-100'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
                    <TrendingUp size={24} className="text-white" />
                  </div>
                  <span className="text-xl font-black tracking-tighter uppercase">FinSense</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:bg-white/5 rounded-xl transition-colors">
                  <X size={24} />
                </button>
              </div>

              <nav className="flex-1 p-6 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black transition-all uppercase tracking-widest ${
                      activeTab === item.id 
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                        : theme === 'dark' ? 'text-slate-400 hover:bg-slate-800/50 hover:text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon size={20} />
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className={`p-6 border-t space-y-4 ${
                theme === 'dark' ? 'border-slate-800' : 'border-slate-100'
              }`}>
                <button 
                  onClick={toggleTheme}
                  className={`w-full flex items-center justify-between gap-3 px-5 py-4 rounded-2xl text-xs font-black transition-all uppercase tracking-widest ${
                    theme === 'dark' ? 'bg-slate-800 text-amber-400' : 'bg-slate-100 text-indigo-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    <span>{theme === 'dark' ? 'System Light' : 'System Dark'}</span>
                  </div>
                </button>

                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-xs font-black text-rose-500 hover:bg-rose-500/10 transition-all uppercase tracking-widest"
                >
                  <LogOut size={20} />
                  Terminate Session
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
