import { useState } from 'react';
import { MessageSquare, ThumbsUp, Plus, User, Search, Hash, Clock, ArrowRight } from 'lucide-react';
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
}

export default function Forum() {
  const { user } = useAuth();
  const { data: posts, add: addPost, update: updatePost } = useFirestore<ForumPost>('forum_posts', {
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
      createdAt: new Date().toISOString()
    });

    toast.success('Post created! Thanks for contributing.');
    setShowAddModal(false);
    setNewPost({ title: '', content: '', category: 'General' });
  };

  const handleLike = async (post: ForumPost) => {
    await updatePost(post.id, { likes: (post.likes || 0) + 1 });
  };

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search discussions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
        >
          <Plus size={20} />
          Start Discussion
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Categories */}
        <div className="hidden lg:block space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4 mb-4">Categories</h4>
          {categories.map(c => (
            <button key={c} className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-white hover:text-indigo-600 transition-all flex items-center gap-2 group">
              <Hash size={14} className="text-slate-300 group-hover:text-indigo-400" />
              {c}
            </button>
          ))}
        </div>

        {/* Posts List */}
        <div className="lg:col-span-3 space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center opacity-50 italic">
              <p>No discussions found. Be the first to start one!</p>
            </div>
          ) : filteredPosts.map(post => (
            <motion.div 
              layout
              key={post.id} 
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-wider">{post.category}</span>
                <span className="text-xs text-slate-300 flex items-center gap-1"><Clock size={12} /> {new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{post.title}</h3>
              <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">{post.content}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                    {post.authorName.charAt(0)}
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{post.authorName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleLike(post); }}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <ThumbsUp size={16} />
                    <span className="text-xs font-bold">{post.likes || 0}</span>
                  </button>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <MessageSquare size={16} />
                    <span className="text-xs font-bold">0</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Discussion Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-[70] p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">New Discussion</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Topic Title</label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Best index funds for 2026?"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Category</label>
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Content</label>
                  <textarea
                    rows={6}
                    value={newPost.content}
                    onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Share your thoughts, strategies or questions..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none ml-0"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 group"
                >
                  Post to Community <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
