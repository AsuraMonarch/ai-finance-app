import { useAlerts, AlertType, AlertSeverity } from '../hooks/useAlerts';
import { Bell, X, AlertTriangle, TrendingUp, Info, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: Props) {
  const { alerts, markAsRead, markAllAsRead } = useAlerts();
  const unreadCount = alerts.filter(a => !a.isRead).length;

  const getIcon = (type: AlertType, severity: AlertSeverity) => {
    switch (type) {
      case AlertType.BUDGET:
        return <AlertTriangle size={18} className={severity === AlertSeverity.HIGH ? 'text-rose-500' : 'text-amber-500'} />;
      case AlertType.MARKET:
        return <TrendingUp size={18} className="text-indigo-500" />;
      default:
        return <Info size={18} className="text-blue-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10, translateX: '10%' }}
            animate={{ opacity: 1, scale: 1, y: 0, translateX: '0%' }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="fixed top-24 right-4 lg:right-12 w-full max-w-sm glass border border-white/10 rounded-[32px] shadow-2xl z-[101] overflow-hidden"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black uppercase tracking-tighter italic">Protocol Alerts</h3>
                <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">{unreadCount} Pending Notifications</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="p-2 hover:bg-white/5 rounded-xl transition-colors text-indigo-500"
                    title="Acknowledge All"
                  >
                    <Check size={20} />
                  </button>
                )}
                <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="p-12 text-center opacity-20">
                  <Bell size={48} className="mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Signal Quiet</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {alerts.map((alert) => (
                    <div 
                      key={alert.id} 
                      className={`p-6 transition-colors relative group ${alert.isRead ? 'opacity-50' : 'bg-indigo-500/5'}`}
                      onClick={() => markAsRead(alert.id)}
                    >
                      <div className="flex gap-4">
                        <div className={`mt-1 w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          alert.severity === AlertSeverity.HIGH ? 'bg-rose-500/10' : 
                          alert.severity === AlertSeverity.MEDIUM ? 'bg-amber-500/10' : 'bg-indigo-500/10'
                        }`}>
                          {getIcon(alert.type, alert.severity)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black uppercase tracking-tight mb-1">{alert.type} Alert</p>
                          <p className="text-sm font-medium opacity-80 leading-relaxed truncate">{alert.message}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mt-2">
                            {formatDistanceToNow(new Date(alert.createdAt))} ago
                          </p>
                        </div>
                        {!alert.isRead && (
                          <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 bg-white/5 text-center">
              <button className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">
                System Logs Terminal
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
