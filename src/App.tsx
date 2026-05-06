/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Investments from './pages/Investments';
import VirtualTrading from './pages/VirtualTrading';
import Forum from './pages/Forum';
import LiveChat from './pages/LiveChat';
import EducationalBlog from './pages/EducationalBlog';
import AIAdvisor from './pages/AIAdvisor';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'transactions': return <Transactions />;
      case 'budgets': return <Budgets />;
      case 'investments': return <Investments />;
      case 'trading': return <VirtualTrading />;
      case 'forum': return <Forum />;
      case 'chat': return <LiveChat />;
      case 'blog': return <EducationalBlog />;
      case 'advisor': return <AIAdvisor />;
      default: return <Dashboard />;
    }
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppLayout activeTab={activeTab} setActiveTab={setActiveTab}>
          {renderContent()}
        </AppLayout>
      </AuthProvider>
    </ThemeProvider>
  );
}
