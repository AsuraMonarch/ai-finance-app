import { useState, useEffect, useRef } from 'react';
import { Send, Hash, Users, MessageCircle, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { socket } from '../lib/socket';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  room: string;
  senderName: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export default function LiveChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [room, setRoom] = useState('global');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socket.connect();
    socket.emit('join-room', room);

    socket.on('new-message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.off('new-message');
      socket.disconnect();
    };
  }, [room]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !user) return;
    
    const msg: Message = {
      room,
      senderName: user.displayName || 'Anonymous',
      senderId: user.uid,
      text: input.trim(),
      timestamp: new Date().toISOString()
    };

    socket.emit('send-message', msg);
    setInput('');
  };

  const rooms = [
    { id: 'global', name: 'Global Finance', desc: 'Main discussion for everyone' },
    { id: 'investing', name: 'Investing Hub', desc: 'Stock market and crypto' },
    { id: 'budgeting', name: 'Budgeting 101', desc: 'Saving tips and tricks' },
    { id: 'crypto', name: 'Crypto Corner', desc: 'Blockchain and digital assets' },
  ];

  return (
    <div className="h-[calc(100vh-10rem)] flex bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl">
      {/* Rooms Sidebar */}
      <div className="hidden md:flex flex-col w-72 border-r border-slate-100 bg-slate-50">
        <div className="p-6 border-b border-slate-100 bg-white">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <MessageCircle size={20} className="text-indigo-600" /> Chat Channels
          </h3>
          <p className="text-xs text-slate-400 mt-1">Connect with other members</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {rooms.map(r => (
            <button
              key={r.id}
              onClick={() => { setRoom(r.id); setMessages([]); }}
              className={`w-full text-left p-4 rounded-2xl transition-all ${
                room === r.id ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-200/50 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Hash size={16} />
                <span className="font-bold text-sm tracking-tight">{r.name}</span>
              </div>
              <p className={`text-[10px] ${room === r.id ? 'text-indigo-100' : 'text-slate-400'}`}>{r.desc}</p>
            </button>
          ))}
        </div>
        <div className="p-6 bg-white flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-600 font-bold">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            Online Now
          </div>
          <span className="text-slate-400 font-mono">1,248</span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="md:hidden p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Hash size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">#{room} channel</h4>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center gap-1">
                <Users size={10} /> Active Conversation
              </p>
            </div>
          </div>
          <button className="p-2 text-slate-300 hover:text-indigo-600">
            <Info size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 px-8">
              <MessageCircle size={64} className="mb-4 text-slate-300" />
              <p className="text-slate-900 font-bold">No messages yet in #{room}</p>
              <p className="text-sm mt-1">Be the first to share a financial strategy!</p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                key={idx} 
                className={`flex gap-3 ${m.senderId === user?.uid ? 'flex-row-reverse' : ''}`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                  <img src={`https://ui-avatars.com/api/?name=${m.senderName}`} alt={m.senderName} />
                </div>
                <div className={`max-w-[70%] ${m.senderId === user?.uid ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[10px] font-bold text-slate-500">{m.senderName}</span>
                    <span className="text-[10px] text-slate-300">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className={`p-3 rounded-2xl text-sm ${
                    m.senderId === user?.uid 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none shadow-sm'
                  }`}>
                    {m.text}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Message #${room}...`}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-5 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="absolute right-1.5 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
