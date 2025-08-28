
import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Edit, Trash2, Zap, Mail, Phone, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

export function LeadCard({ lead, onView, onEdit, onDelete, onScore, index }) {
  const { toast } = useToast();

  const getBadgeVariant = (score) => {
    switch (score) {
      case 'Hot': return 'hot';
      case 'Warm': return 'warm';
      case 'Cold': return 'cold';
      default: return 'default';
    }
  };

  const handleAction = (action, actionName) => {
    if (action) {
      action(lead);
    } else {
      toast({
        title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="h-full"
    >
      <Card className="glass-card border-slate-700/50 h-full hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">{lead.name}</h3>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Building className="h-4 w-4" />
                <span>{lead.company}</span>
              </div>
            </div>
            <Badge variant={getBadgeVariant(lead.leadScore)}>
              {lead.leadScore}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {lead.email && (
              <div className="flex items-center space-x-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{lead.email}</span>
              </div>
            )}
            {lead.phone && (
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{lead.phone}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Lead Source</p>
            <p className="text-sm">{lead.leadSource}</p>
          </div>

          {lead.engagementNotes && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Notes</p>
              <p className="text-sm line-clamp-2">{lead.engagementNotes}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
            <div className="flex space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleAction(onView, 'view')}
                className="hover:bg-blue-500/10 hover:text-blue-400"
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleAction(onEdit, 'edit')}
                className="hover:bg-green-500/10 hover:text-green-400"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleAction(onDelete, 'delete')}
                className="hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleAction(onScore, 'score')}
              className="hover:bg-purple-500/10 hover:text-purple-400"
            >
              <Zap className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
