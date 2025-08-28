
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import { LoginForm } from '@/components/auth/LoginForm';
import { SignupForm } from '@/components/auth/SignupForm';
import { Header } from '@/components/layout/Header';
import { LeadsPage } from '@/pages/LeadsPage';
import { AppointmentsPage } from '@/pages/AppointmentsPage';
import { FeedbackPage } from '@/pages/FeedbackPage';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard';
import { getCurrentUser, initializeDemoUsers, hasPermission, AUTH_ROLES } from '@/lib/auth';
import { initializeDemoData } from '@/lib/database';
import { Sidebar } from '@/components/layout/Sidebar';
import { ThemeProvider } from '@/components/theme-provider';

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    initializeDemoUsers();
    initializeDemoData();
    
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setIsLoading(false);
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <div className="min-h-screen bg-background gradient-bg flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <AnimatePresence mode="wait">
              {authMode === 'login' ? (
                <LoginForm
                  key="login"
                  onSuccess={handleAuthSuccess}
                  onToggleMode={() => setAuthMode('signup')}
                />
              ) : (
                <SignupForm
                  key="signup"
                  onSuccess={handleAuthSuccess}
                  onToggleMode={() => setAuthMode('login')}
                />
              )}
            </AnimatePresence>
          </div>
          <Toaster />
        </div>
      </ThemeProvider>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <AnalyticsDashboard user={user} />;
      case 'leads':
        return <LeadsPage user={user} />;
      case 'appointments':
        return <AppointmentsPage user={user} />;
      case 'feedback':
        return <FeedbackPage user={user} />;
      case 'audit':
        return hasPermission(user.role, AUTH_ROLES.ADMIN) ? (
          <AuditLogsPage />
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Access denied. Admin privileges required.</p>
          </div>
        );
      default:
        return <AnalyticsDashboard user={user} />;
    }
  };

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <div className="min-h-screen bg-background gradient-bg text-foreground">
        <Header user={user} onLogout={handleLogout} />
        
        <div className="flex">
          <Sidebar 
            user={user} 
            currentPage={currentPage} 
            onPageChange={setCurrentPage} 
          />
          
          <main className="flex-1 p-6 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
        
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
