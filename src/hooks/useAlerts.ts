import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, getDocs, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useFirestore } from './useFirestore';
import { Transaction, Budget } from '../types';

export enum AlertType {
  BUDGET = 'budget',
  MARKET = 'market',
  INFO = 'info'
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export interface Alert {
  id: string;
  userId: string;
  type: AlertType;
  message: string;
  severity: AlertSeverity;
  isRead: boolean;
  createdAt: string;
  uniqueKey?: string;
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: transactions } = useFirestore<Transaction>('transactions');
  const { data: budgets } = useFirestore<Budget>('budgets');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'alerts'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alertsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Alert));
      setAlerts(alertsList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Budget Monitoring Logic
  useEffect(() => {
    if (!auth.currentUser || transactions.length === 0 || budgets.length === 0) return;

    const checkBudgets = async () => {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      for (const budget of budgets) {
        // Calculate spending for this category in current month
        const monthlySpending = transactions
          .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && 
                   t.category === budget.category && 
                   d.getMonth() === currentMonth && 
                   d.getFullYear() === currentYear;
          })
          .reduce((sum, t) => sum + t.amount, 0);

        const percentage = (monthlySpending / budget.amount) * 100;

        if (percentage >= 100) {
          await createAlertIfNotExists(
            `Budget exceeded for ${budget.category}! You've spent $${monthlySpending.toLocaleString()} against a limit of $${budget.amount.toLocaleString()}.`,
            AlertSeverity.HIGH,
            AlertType.BUDGET,
            `${budget.category}-exceeded-${currentMonth}-${currentYear}`
          );
        } else if (percentage >= 80) {
          await createAlertIfNotExists(
            `Budget warning for ${budget.category}. You've reached ${Math.round(percentage)}% of your $${budget.amount.toLocaleString()} limit.`,
            AlertSeverity.MEDIUM,
            AlertType.BUDGET,
            `${budget.category}-warning-${currentMonth}-${currentYear}`
          );
        }
      }
    };

    checkBudgets();
  }, [transactions, budgets]);

  // Market Monitoring Logic (Simulated)
  useEffect(() => {
    if (!auth.currentUser) return;

    const simulateMarketAlerts = async () => {
      // In a real app, this would be based on portfolio performance or price shifts
      // Here we simulate a "Volatility Alert" occasionally
      const shouldAlert = Math.random() > 0.95; // 5% chance on load for demo
      if (shouldAlert) {
        await createAlertIfNotExists(
          "High volatility detected in Tech sector. AI Analysis suggests defensive positioning.",
          AlertSeverity.MEDIUM,
          AlertType.MARKET,
          'market-volatility-tech'
        );
      }
    };

    simulateMarketAlerts();
  }, []);

  const createAlertIfNotExists = async (message: string, severity: AlertSeverity, type: AlertType, uniqueKey: string) => {
    if (!auth.currentUser) return;

    // Check if an unread alert with similar message exists recently to avoid spam
    const existing = alerts.find(a => a.message.includes(message.split('.')[0]) && !a.isRead);
    if (existing) return;

    try {
      await addDoc(collection(db, 'alerts'), {
        userId: auth.currentUser.uid,
        message,
        severity,
        type,
        isRead: false,
        createdAt: new Date().toISOString(),
        uniqueKey // Used to prevent duplicate alerts for same event
      });
    } catch (error) {
      console.error("Error creating alert:", error);
    }
  };

  const markAsRead = async (alertId: string) => {
    try {
      await updateDoc(doc(db, 'alerts', alertId), { isRead: true });
    } catch (error) {
      console.error("Error marking alert as read:", error);
    }
  };

  const markAllAsRead = async () => {
    const unread = alerts.filter(a => !a.isRead);
    for (const a of unread) {
      await markAsRead(a.id);
    }
  };

  return { alerts, loading, markAsRead, markAllAsRead };
}
