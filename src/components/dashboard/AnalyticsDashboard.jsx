
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Calendar, Star, Brain, Target, Clock, Award, PieChart, BarChart2, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { getAnalytics, getLeadRecommendations } from '@/lib/database';
import { PieChart as RePieChart, Pie, BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

export function AnalyticsDashboard({ user }) {
  const analytics = getAnalytics();
  const recommendations = getLeadRecommendations();
  const { toast } = useToast();

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042']; // Purple, Teal, Yellow, Orange

  const statCards = [
    { title: 'Total Leads', value: analytics.leadCounts.total, icon: Users, color: 'text-primary', bgColor: 'bg-primary/10' },
    { title: 'Hot Leads', value: analytics.leadCounts.hot, icon: Target, color: 'text-red-400', bgColor: 'bg-red-500/10' },
    { title: 'Warm Leads', value: analytics.leadCounts.warm, icon: TrendingUp, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
    { title: 'Cold Leads', value: analytics.leadCounts.cold, icon: Clock, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
    { title: 'Appointments This Week', value: analytics.appointmentCounts.thisWeek, icon: Calendar, color: 'text-green-400', bgColor: 'bg-green-500/10' },
    { title: 'Appointments This Month', value: analytics.appointmentCounts.thisMonth, icon: Calendar, color: 'text-secondary', bgColor: 'bg-secondary/10' },
    { title: 'Average Rating', value: analytics.feedbackStats.averageRating, icon: Star, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
    { title: 'Total Feedback', value: analytics.feedbackStats.totalFeedback, icon: Award, color: 'text-pink-400', bgColor: 'bg-pink-500/10' }
  ];

  const leadFunnelData = [
    { name: 'New', value: analytics.leadConversionFunnel.data[0] },
    { name: 'Contacted', value: analytics.leadConversionFunnel.data[1] },
    { name: 'Qualified', value: analytics.leadConversionFunnel.data[2] },
    { name: 'Converted', value: analytics.leadConversionFunnel.data[3] },
  ];

  const handleExportPDF = () => {
    toast({
      title: "🚧 PDF Export Not Implemented",
      description: "This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
    });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-primary to-secondary rounded-lg">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Welcome, {user.name}! Here's your performance overview.</p>
          </div>
        </div>
        <Button onClick={handleExportPDF} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="glass-card hover:shadow-lg hover:shadow-primary/20 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass-card h-full">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart2 className="h-5 w-5 mr-2 text-primary" />
                Lead Conversion Funnel
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={leadFunnelData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.5)" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                  <Legend />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card className="glass-card h-full">
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2 text-secondary" />
                Lead Score Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={[
                      { name: 'Hot', value: analytics.leadCounts.hot },
                      { name: 'Warm', value: analytics.leadCounts.warm },
                      { name: 'Cold', value: analytics.leadCounts.cold },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    <Cell fill="#ef4444" />
                    <Cell fill="#f59e0b" />
                    <Cell fill="#3b82f6" />
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Brain className="h-5 w-5 mr-2 text-purple-400" />
              Personalized Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-1">Top 5 Leads to Act On Today:</h4>
              {recommendations.length > 0 ? (
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {recommendations.map(lead => (
                    <li key={lead.id}>{lead.name} ({lead.company}) - Score: {lead.leadScore} {lead.aiEmojiInsight}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No specific recommendations right now. Keep engaging!</p>
              )}
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Agent Engagement Rating:</h4>
              <p className="text-sm text-muted-foreground">🚧 Feature coming soon! Track your activity and impact.</p>
            </div>
             <div>
              <h4 className="font-semibold text-sm mb-1">Nurture Bucket:</h4>
              <p className="text-sm text-muted-foreground">🚧 Feature coming soon! Identify leads needing attention.</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
