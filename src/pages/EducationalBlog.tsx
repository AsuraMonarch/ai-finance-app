import { BookMarked, Clock, ChevronRight, TrendingUp, ShieldCheck, Zap, ArrowRight, PieChart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestore } from '../hooks/useFirestore';

interface BlogArticle {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date?: string;
  createdAt?: string;
  icon?: string;
  color: string;
}

export default function EducationalBlog() {
  const { data: dbArticles, loading } = useFirestore<BlogArticle>('blog', { 
    mineOnly: false, 
    orderByField: 'createdAt' 
  });
  const staticArticles = [
    {
      id: '1',
      title: "Mastering the 50/30/20 Rule",
      excerpt: "Learn how to divide your monthly income for better financial stability and long-term wealth building.",
      category: "Budgeting",
      date: "May 10, 2026",
      icon: 'PieChart',
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      id: '2',
      title: "Compound Interest: The 8th Wonder",
      excerpt: "Why starting early is more important than how much you start with. An in-depth look at time-weighted growth.",
      category: "Investing",
      date: "May 08, 2026",
      icon: 'TrendingUp',
      color: "bg-emerald-100 text-emerald-600"
    },
    {
      id: '3',
      title: "Understanding Risk Management",
      excerpt: "Don't put all your eggs in one basket. Strategies for diversifying your portfolio across asset classes.",
      category: "Strategy",
      date: "May 05, 2026",
      icon: 'ShieldCheck',
      color: "bg-amber-100 text-amber-600"
    },
    {
      id: '4',
      title: "The Future of Digital Assets",
      excerpt: "Exploring the impact of blockchain technology on traditional finance and what it means for your portfolio.",
      category: "Crypto",
      date: "May 01, 2026",
      icon: 'Zap',
      color: "bg-purple-100 text-purple-600"
    }
  ];

  const articles = dbArticles.length > 0 ? dbArticles : staticArticles;

  const getIcon = (iconName?: string) => {
    switch (iconName) {
      case 'TrendingUp': return <TrendingUp size={28} />;
      case 'ShieldCheck': return <ShieldCheck size={28} />;
      case 'Zap': return <Zap size={28} />;
      case 'PieChart': return <PieChart size={28} />;
      default: return <BookMarked size={28} />;
    }
  };

  return (
    <div className="space-y-12">
      {/* Featured Header */}
      <div className="relative h-96 rounded-[3rem] overflow-hidden group">
        <img 
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" 
          alt="Financial Growth" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent"></div>
        <div className="absolute bottom-12 left-12 right-12">
          <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 inline-block">Featured Insight</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight leading-none uppercase">The New Era of<br/>Personal Wealth</h2>
          <p className="text-slate-300 max-w-xl mb-6 text-lg">How AI is changing the way we manage, invest, and grow our hard-earned money in a volatile market.</p>
          <button className="flex items-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold hover:bg-slate-100 transition-all group/btn uppercase tracking-widest text-xs">
            Read Full Article <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {loading && dbArticles.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-64 bg-slate-100/50 animate-pulse rounded-[2.5rem] border border-slate-100"></div>
          ))}
        </div>
      ) : (
        /* Article Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {articles.map((article, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              key={article.id}
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex flex-col"
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`p-4 rounded-2xl ${article.color || 'bg-slate-100 text-slate-600'}`}>
                  {getIcon(article.icon)}
                </div>
                <span className="text-xs font-bold text-slate-400 flex items-center gap-2 uppercase tracking-widest">
                  <Clock size={14} /> {article.date || (article.createdAt ? new Date(article.createdAt).toLocaleDateString() : 'New')}
                </span>
              </div>
              <span className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2">{article.category}</span>
              <h3 className="text-2xl font-black text-slate-900 mb-4 group-hover:text-indigo-600 transition-colors uppercase tracking-tighter leading-tight">{article.title}</h3>
              <p className="text-slate-500 mb-8 flex-1 leading-relaxed">{article.excerpt}</p>
              <button className="flex items-center gap-2 text-slate-900 font-bold group/link text-sm uppercase tracking-widest border-t border-slate-50 pt-6">
                Learn More <ArrowRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Newsletter Section */}
      <div className="bg-slate-900 rounded-[3rem] p-12 text-center overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <BookMarked size={48} className="mx-auto text-indigo-500 mb-6" />
          <h3 className="text-3xl font-black text-white mb-4 uppercase tracking-tight">Stay Ahead of the Curve</h3>
          <p className="text-slate-400 max-w-lg mx-auto mb-8">Join 50,000+ others receiving weekly expert analysis on market trends and personal finance strategies.</p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="flex-1 bg-white/10 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
            <button className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs">
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
