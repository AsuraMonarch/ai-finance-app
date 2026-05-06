import { useState } from 'react';
import { MessageSquare, ThumbsUp, Plus, Search, Hash, Clock, ArrowRight, ShieldAlert, Trash2, Flag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  createdAt: string;
  isFlagged?: boolean;
  flagCount?: number;
}

export default function Forum() {
  const { user, isAdmin } = useAuth();
  const { data: posts, add: addPost, update: updatePost, remove: removePost } = useFirestore<ForumPost>('forum_posts', {
    mineOnly: false,
    orderByField: 'createdAt'
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'General' });
  const [search, setSearch] = useState('');

  const categories = ['General', 'Stocks', 'Budgeting', 'Crypto', 'Early Retirement', 'Taxes'];

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;

    await addPost({
      ...newPost,
      authorId: user?.uid,
      authorName: user?.displayName || 'Member',
      likes: 0,
      flagCount: 0,
      createdAt: new Date().toISOString()
    });

    toast.success('Post created! Thanks for contributing.');
    setShowAddModal(false);
    setNewPost({ title: '', content: '', category: 'General' });
  };

  const handleLike = async (post: ForumPost) => {
    await updatePost(post.id, { likes: (post.likes || 0) + 1 });
  };

  const handleFlag = async (post: ForumPost) => {
    if (!user) {
      toast.error('Please sign in to flag posts');
      return;
    }
    await updatePost(post.id, { 
      flagCount: (post.flagCount || 0) + 1,
      isFlagged: true 
    });
    toast.success('Post flagged for moderation. Thanks for keeping the community safe.');
  };

  const handleDelete = async (postId: string) => {
    if (!isAdmin) return;
    if (confirm('Are you sure you want to delete this post?')) {
      await removePost(postId);
      toast.success('Post removed by administrator.');
    }
  };

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic font-display leading-[0.9]">Intelligence Network</h2>
          <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40 mt-3">Peer-to-Peer Financial Strategy & Knowledge Base</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative group min-w-[300px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
              type="text"
              placeholder="QUERY DISCUSSIONS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-16 pl-14 pr-6 rounded-2xl glass border border-transparent focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-black uppercase tracking-widest text-[10px]"
            />
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-3 h-16 px-8 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={20} />
            Initialize Thread
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar Categories */}
        <div className="hidden lg:block space-y-6">
          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4 mb-6">Directory Sectors</h4>
            <div className="space-y-1">
              {categories.map(c => (
                <button key={c} className="w-full text-left px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:glass hover:text-indigo-500 transition-all flex items-center gap-4 group">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-indigo-500 group-hover:scale-150 transition-all shadow-sm" />
                  {c}
                </button>
              ))}
            </div>
          </div>
          
          {isAdmin && (
            <div className="mt-12 p-8 glass rounded-[40px] border border-indigo-500/20 shadow-xl shadow-indigo-500/5">
              <div className="flex items-center gap-3 text-indigo-500 mb-4">
                <ShieldAlert size={20} />
                <span className="text-[10px] font-black uppercase tracking-widest">Protocol Authority</span>
              </div>
              <p className="text-[10px] font-medium opacity-40 leading-relaxed uppercase tracking-widest">
                Elevated privileges detected. Protocol allows for immediate administrative intervention and data sanitation.
              </p>
            </div>
          )}
        </div>

        {/* Posts List */}
        <div className="lg:col-span-3 space-y-6">
          {filteredPosts.length === 0 ? (
            <div className="glass p-24 rounded-[50px] border text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl rounded-full" />
              <div className="relative z-10 flex flex-col items-center gap-6">
                <MessageSquare size={64} className="opacity-10" />
                <p className="font-black uppercase tracking-widest text-[10px] opacity-30 mt-4">Sector currently vacant. Be the first to propagate intelligence.</p>
              </div>
            </div>
          ) : filteredPosts.map(post => (
            <motion.div 
              layout
              key={post.id} 
              className={`glass p-10 rounded-[40px] border shadow-2xl hover:shadow-indigo-500/10 transition-all cursor-pointer group relative overflow-hidden ${
                post.isFlagged && isAdmin ? 'border-rose-500/50 bg-rose-500/5' : 'border-transparent hover:border-indigo-500/30'
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
              
              {post.isFlagged && isAdmin && (
                <div className="absolute top-8 right-8 flex items-center gap-2 px-4 py-2 bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rose-500/20 animate-pulse">
                  <Flag size={12} />
                  PROTOCOL BREACH ({post.flagCount})
                </div>
              )}
              
              <div className="flex items-center gap-3 mb-6">
                <span className="px-4 py-1.5 glass border border-white/5 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">{post.category}</span>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-20 flex items-center gap-2"><Clock size={12} /> {new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              
              <h3 className="text-2xl font-black tracking-tighter uppercase italic group-hover:text-indigo-500 transition-colors mb-4">{post.title}</h3>
              <p className="opacity-60 text-sm font-medium line-clamp-3 mb-10 leading-relaxed uppercase tracking-tight">{post.content}</p>
              
              <div className="flex items-center justify-between pt-8 border-t border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl glass border border-indigo-500/20 text-indigo-500 flex items-center justify-center font-black text-xs uppercase shadow-lg group-hover:scale-110 transition-transform">
                    {post.authorName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Operative</span>
                    <p className="text-sm font-black uppercase tracking-tight">{post.authorName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleLike(post); }}
                    className="flex items-center gap-2 h-12 px-6 glass border border-white/5 text-slate-400 hover:text-emerald-500 hover:border-emerald-500/30 transition-all rounded-2xl group/btn"
                  >
                    <ThumbsUp size={18} className="group-hover/btn:scale-125 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{post.likes || 0}</span>
                  </button>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleFlag(post); }}
                    className="flex items-center justify-center w-12 h-12 glass border border-white/5 text-slate-400 hover:text-rose-500 hover:border-rose-500/30 transition-all rounded-2xl group/btn"
                    title="Flag protocol breach"
                  >
                    <Flag size={18} className="group-hover/btn:scale-125 transition-transform" />
                  </button>

                  {isAdmin && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(post.id); }}
                      className="flex items-center justify-center w-12 h-12 glass border border-white/5 text-slate-300 hover:text-rose-600 hover:bg-rose-500/10 transition-all rounded-2xl"
                      title="Sanitize node"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Discussion Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-[#020617]/90 backdrop-blur-3xl"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 40 }}
              className="relative w-full max-w-3xl glass p-14 rounded-[60px] shadow-[0_50px_100px_rgba(0,0,0,0.5)] border border-white/5"
            >
              <div className="flex items-center justify-between mb-12">
                <div className="text-left">
                  <h3 className="text-4xl font-black tracking-tighter uppercase italic font-display">New Dissemination</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mt-2">Propagate intel across the network</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-5 rounded-3xl hover:bg-white/5 transition-colors">
                  <Plus size={32} className="rotate-45" />
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-8 text-left">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Thread Header</label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="ENTER TOPIC TITLE..."
                      className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-5 px-6 font-black uppercase tracking-widest text-[12px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      required
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Tactical Sector</label>
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-500/5 border border-white/10 rounded-2xl py-5 px-6 font-black uppercase tracking-widest text-[12px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all cursor-pointer"
                    >
                      {categories.map(c => <option key={c} value={c} className="bg-[#020617] text-white">{c.toUpperCase()}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-40 px-1">Intel Payload</label>
                  <textarea
                    rows={8}
                    value={newPost.content}
                    onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="ENTER INTELLIGENCE DATA..."
                    className="w-full bg-slate-500/5 border border-white/10 rounded-[32px] py-6 px-8 font-black uppercase tracking-widest text-[12px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all resize-none"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-7 rounded-[32px] shadow-[0_20px_60px_rgba(79,70,229,0.4)] transition-all flex items-center justify-center gap-4 group uppercase tracking-widest text-xs"
                >
                  Broadcast Intelligence <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
