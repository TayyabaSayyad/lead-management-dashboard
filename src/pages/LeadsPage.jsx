
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Users, Zap, Tag, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { LeadCard } from '@/components/leads/LeadCard';
import { LeadModal } from '@/components/leads/LeadModal';
import { CreateLeadModal } from '@/components/leads/CreateLeadModal';
import { getLeads, deleteLead, scoreLeadWithAI, LEAD_SCORES, addCommentToLead, addTagToLead, removeTagFromLead } from '@/lib/database';

export function LeadsPage({ user }) {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leads, searchTerm, scoreFilter]);

  const loadLeads = () => {
    const allLeads = getLeads();
    setLeads(allLeads);
  };

  const filterLeads = () => {
    let filtered = leads;

    if (searchTerm) {
      filtered = filtered.filter(lead =>
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (lead.tags && lead.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
      );
    }

    if (scoreFilter !== 'all') {
      filtered = filtered.filter(lead => lead.leadScore === scoreFilter);
    }

    setFilteredLeads(filtered);
  };

  const handleViewLead = (lead) => {
    setSelectedLead(lead);
    setShowLeadModal(true);
  };

  const handleEditLead = (lead) => {
    toast({
      title: "🚧 Edit Lead Not Implemented",
      description: "This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
    });
  };

  const handleDeleteLead = (lead) => {
    if (window.confirm(`Are you sure you want to delete ${lead.name}?`)) {
      deleteLead(lead.id);
      loadLeads();
      toast({
        title: "Lead deleted",
        description: `${lead.name} has been removed.`,
      });
    }
  };

  const handleScoreLead = (lead) => {
    const updatedLead = scoreLeadWithAI(lead.id);
    if (updatedLead) {
      loadLeads();
      if (selectedLead && selectedLead.id === updatedLead.id) {
        setSelectedLead(updatedLead);
      }
      toast({
        title: "Lead Scored by AI!",
        description: `${updatedLead.name} is now ${updatedLead.leadScore}. ${updatedLead.aiEmojiInsight}`,
      });
    }
  };

  const handleLeadCreated = (newLead) => {
    loadLeads();
    // Optionally score new lead immediately
    // handleScoreLead(newLead); 
  };

  const handleLeadUpdate = (updatedLead) => {
    setSelectedLead(updatedLead);
    loadLeads();
  };

  const handleAddComment = (leadId, commentText) => {
    const updatedLead = addCommentToLead(leadId, commentText);
    if (updatedLead) {
      handleLeadUpdate(updatedLead);
      toast({ title: "Comment added", description: "Your comment has been saved." });
    }
  };

  const handleAddTag = (leadId, tagName) => {
    const updatedLead = addTagToLead(leadId, tagName);
    if (updatedLead) {
      handleLeadUpdate(updatedLead);
      toast({ title: "Tag added", description: `Tag "${tagName}" added.` });
    }
  };
  
  const handleRemoveTag = (leadId, tagName) => {
    const updatedLead = removeTagFromLead(leadId, tagName);
    if (updatedLead) {
      handleLeadUpdate(updatedLead);
      toast({ title: "Tag removed", description: `Tag "${tagName}" removed.` });
    }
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
            <Users className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Leads Management</h1>
            <p className="text-muted-foreground">Manage and track your leads with AI insights</p>
          </div>
        </div>

        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Lead
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads by name, company, email, or tag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={scoreFilter} onValueChange={setScoreFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by score" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Scores</SelectItem>
            <SelectItem value={LEAD_SCORES.HOT}>Hot Leads</SelectItem>
            <SelectItem value={LEAD_SCORES.WARM}>Warm Leads</SelectItem>
            <SelectItem value={LEAD_SCORES.COLD}>Cold Leads</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {filteredLeads.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center py-12 glass-card rounded-xl"
        >
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No leads found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || scoreFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first lead!'
            }
          </p>
          {!searchTerm && scoreFilter === 'all' && (
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Lead
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredLeads.map((lead, index) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              index={index}
              onView={handleViewLead}
              onEdit={handleEditLead}
              onDelete={handleDeleteLead}
              onScore={handleScoreLead}
            />
          ))}
        </motion.div>
      )}

      <LeadModal
        lead={selectedLead}
        isOpen={showLeadModal}
        onClose={() => setShowLeadModal(false)}
        onLeadUpdate={handleLeadUpdate}
        onScoreLead={handleScoreLead}
        onAddComment={handleAddComment}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
      />

      <CreateLeadModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onLeadCreated={handleLeadCreated}
      />
    </div>
  );
}