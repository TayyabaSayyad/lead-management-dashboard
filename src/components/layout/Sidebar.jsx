
import React from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  MessageSquare, 
  FileText, 
  Brain,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { hasPermission, AUTH_ROLES } from '@/lib/auth';

export function Sidebar({ user, currentPage, onPageChange }) {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      requiredRole: AUTH_ROLES.SALES_AGENT
    },
    {
      id: 'leads',
      label: 'Leads',
      icon: Users,
      requiredRole: AUTH_ROLES.SALES_AGENT
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: Calendar,
      requiredRole: AUTH_ROLES.SALES_AGENT
    },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: MessageSquare,
      requiredRole: AUTH_ROLES.SALES_AGENT
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: FileText,
      requiredRole: AUTH_ROLES.ADMIN
    }
  ];

  const visibleItems = menuItems.filter(item => 
    hasPermission(user.role, item.requiredRole)
  );

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-64 glass-card border-r border-slate-700/50 min-h-[calc(100vh-80px)]"
    >
      <div className="p-6">
        <div className="space-y-2">
          {visibleItems.map((item) => (
            <Button
              key={item.id}
              variant={currentPage === item.id ? 'default' : 'ghost'}
              className={`w-full justify-start ${
                currentPage === item.id 
                  ? 'bg-blue-600 hover:bg-blue-700' 
                  : 'hover:bg-slate-800'
              }`}
              onClick={() => onPageChange(item.id)}
            >
              <item.icon className="h-4 w-4 mr-3" />
              {item.label}
              {currentPage === item.id && (
                <ChevronRight className="h-4 w-4 ml-auto" />
              )}
            </Button>
          ))}
        </div>

        <div className="mt-8 p-4 glass-card rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="h-5 w-5 text-purple-400" />
            <span className="font-semibold text-sm">AI Powered</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Smart lead scoring and insights to boost your conversion rates
          </p>
        </div>
      </div>
    </motion.aside>
  );
}
