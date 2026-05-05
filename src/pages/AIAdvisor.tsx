import { useState } from 'react';
import { Send, Bot, User, Sparkles, MessageSquare } from 'lucide-react';
import { getFinancialAdvice } from '../lib/gemini';
import { useFirestore } from '../hooks/useFirestore';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function AIAdvisor() {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: "Hello! I'm your FinSense AI assistant. Ask me anything about budgeting, investments, or how to improve your financial habits. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { data: transactions } = useFirestore<any>('transactions');
  const { data: investments } = useFirestore<any>('investments');

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare context from user data
      const context = `
        User Transactions: ${JSON.stringify(transactions.slice(0, 10))}
        User Investments: ${JSON.stringify(investments)}
        Total transactions count: ${transactions.length}
      `;

      const advice = await getFinancialAdvice(userMessage, context);
      setMessages(prev => [...prev, { role: 'assistant', content: advice }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to my brain right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      <div className="bg-white rounded-t-3xl border-x border-t border-slate-200 p-4 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
            <Bot size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 leading-none">FinSense AI Advisor</h3>
            <p className="text-xs text-slate-400 mt-1">Powered by Gemini AI</p>
          </div>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">
          <Sparkles size={12} /> Pro
        </div>
      </div>

      <div className="flex-1 bg-white border-x border-slate-200 overflow-y-auto p-6 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`p-2 h-max rounded-xl shrink-0 ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {m.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div className={`p-4 rounded-2xl shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-50 text-slate-900 border border-slate-100 rounded-tl-none'}`}>
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="p-2 h-max rounded-xl bg-slate-100 text-slate-600 shrink-0">
                <Bot size={18} />
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl animate-pulse flex gap-1">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-b-3xl border-x border-b border-slate-200 p-4 pb-6 shrink-0">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about your financial health..."
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          FinSense AI can make mistakes. Consider verifying important financial information.
        </p>
      </div>
    </div>
  );
}
