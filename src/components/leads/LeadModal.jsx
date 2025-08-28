
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Zap, Mail, Phone, Building, Calendar, FileText, Brain, MessageSquare, Tag, PlusCircle, Trash2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';


export function LeadModal({ lead, isOpen, onClose, onLeadUpdate, onScoreLead, onAddComment, onAddTag, onRemoveTag }) {
  const [isScoring, setIsScoring] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [newTag, setNewTag] = useState('');
  const { toast } = useToast();

  if (!lead) return null;

  const getBadgeVariant = (score) => {
    switch (score) {
      case 'Hot': return 'hot';
      case 'Warm': return 'warm';
      case 'Cold': return 'cold';
      default: return 'default';
    }
  };

  const handleRescore = async () => {
    setIsScoring(true);
    try {
      onScoreLead(lead);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to rescore lead",
        variant: "destructive",
      });
    } finally {
      setIsScoring(false);
    }
  };

  const handleAddCommentSubmit = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(lead.id, newComment.trim());
    setNewComment('');
  };

  const handleAddTagSubmit = (e) => {
    e.preventDefault();
    if (!newTag.trim()) return;
    onAddTag(lead.id, newTag.trim());
    setNewTag('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto glass-card scrollbar-hide">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between text-2xl">
            <span>{lead.name} <span className="text-lg text-muted-foreground">({lead.company})</span></span>
            <Badge variant={getBadgeVariant(lead.leadScore)} className="text-sm px-3 py-1">
              {lead.leadScore} {lead.aiEmojiInsight}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Detailed view of the lead, AI insights, and activity.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="ai_insights">AI Insights</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <Card className="bg-card/70">
                  <CardHeader><CardTitle className="flex items-center text-lg"><Building className="h-5 w-5 mr-2 text-primary" />Contact Information</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div><Label className="text-xs text-muted-foreground">Business Type</Label><p className="capitalize">{lead.businessType}</p></div>
                    {lead.email && <div className="flex items-center space-x-2"><Mail className="h-4 w-4 text-muted-foreground" /><a href={`mailto:${lead.email}`} className="text-primary hover:underline">{lead.email}</a></div>}
                    {lead.phone && <div className="flex items-center space-x-2"><Phone className="h-4 w-4 text-muted-foreground" /><a href={`tel:${lead.phone}`} className="text-primary hover:underline">{lead.phone}</a></div>}
                    <div><Label className="text-xs text-muted-foreground">Lead Source</Label><p>{lead.leadSource}</p></div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground"><Calendar className="h-4 w-4" /><span>Created {new Date(lead.createdAt).toLocaleDateString()}</span></div>
                  </CardContent>
                </Card>

                {lead.engagementNotes && (
                  <Card className="bg-card/70">
                    <CardHeader><CardTitle className="flex items-center text-lg"><FileText className="h-5 w-5 mr-2 text-primary" />Engagement Notes</CardTitle></CardHeader>
                    <CardContent><p className="text-sm leading-relaxed">{lead.engagementNotes}</p></CardContent>
                  </Card>
                )}
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <Card className="bg-card/70">
                  <CardHeader><CardTitle className="flex items-center text-lg"><Tag className="h-5 w-5 mr-2 text-primary" />Tags</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {(lead.tags || []).map(tag => (
                        <Badge key={tag} variant="secondary" className="flex items-center">
                          {tag}
                          <Button variant="ghost" size="icon" className="h-4 w-4 ml-1 p-0" onClick={() => onRemoveTag(lead.id, tag)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <form onSubmit={handleAddTagSubmit} className="flex gap-2">
                      <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add new tag" className="h-8" />
                      <Button type="submit" size="sm" variant="outline" className="h-8"><PlusCircle className="h-4 w-4 mr-1" />Add</Button>
                    </form>
                  </CardContent>
                </Card>
                
                <Card className="bg-card/70">
                  <CardHeader><CardTitle className="flex items-center text-lg"><MessageSquare className="h-5 w-5 mr-2 text-primary" />Comments</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-48 overflow-y-auto mb-3 scrollbar-hide">
                      {(lead.comments || []).slice().reverse().map(comment => (
                        <div key={comment.id} className="text-sm p-2 bg-background/50 rounded-md">
                          <p className="font-medium">{comment.user}: <span className="text-xs text-muted-foreground">{new Date(comment.timestamp).toLocaleString()}</span></p>
                          <p className="text-muted-foreground">{comment.text}</p>
                        </div>
                      ))}
                      {(lead.comments || []).length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
                    </div>
                    <form onSubmit={handleAddCommentSubmit} className="space-y-2">
                      <Textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Add a comment..." rows={2} />
                      <Button type="submit" size="sm" className="w-full">Add Comment</Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="ai_insights" className="mt-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <Card className="bg-card/70">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center text-lg"><Brain className="h-5 w-5 mr-2 text-secondary" />AI Insights</CardTitle>
                  <Button onClick={handleRescore} disabled={isScoring} size="sm" className="bg-secondary hover:bg-secondary/90">
                    {isScoring ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" /> : <><Zap className="h-4 w-4 mr-2" />Re-score</>}
                  </Button>
                </CardHeader>
                <CardContent>
                  {lead.aiExplanation ? (
                    <div className="space-y-4">
                      <div className="bg-background/50 rounded-lg p-4">
                        <pre className="text-sm whitespace-pre-wrap font-mono">{lead.aiExplanation}</pre>
                      </div>
                      {lead.lastScoredAt && <p className="text-xs text-muted-foreground">Last scored: {new Date(lead.lastScoredAt).toLocaleString()}</p>}
                    </div>
                  ) : (
                    <div className="text-center py-8"><Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" /><p className="text-muted-foreground mb-4">This lead hasn't been scored by AI yet.</p><Button onClick={handleRescore} disabled={isScoring} className="bg-secondary hover:bg-secondary/90"><Zap className="h-4 w-4 mr-2" />Score with AI</Button></div>
                  )}
                </CardContent>
              </Card>
              <Card className="bg-card/70">
                <CardHeader><CardTitle className="text-lg">Lead Attributes (for AI Scoring)</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Quick form submission (<60s)", value: lead.formSubmittedWithin60s },
                    { label: "Appointment scheduled", value: lead.appointmentScheduled },
                    { label: "Responded to follow-up", value: lead.respondedToFollowup },
                    { label: "No response (3+ days)", value: lead.noResponse3Days, destructive: true },
                  ].map(attr => (
                    <div key={attr.label} className="flex items-center justify-between text-sm p-2 bg-background/50 rounded">
                      <span>{attr.label}</span>
                      <Badge variant={attr.value ? (attr.destructive ? 'destructive' : 'default') : 'secondary'}>{attr.value ? 'Yes' : 'No'}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
             <Card className="bg-card/70">
                <CardHeader><CardTitle className="flex items-center text-lg"><Clock className="h-5 w-5 mr-2 text-primary" />Lead Activity Timeline</CardTitle></CardHeader>
                <CardContent className="max-h-96 overflow-y-auto scrollbar-hide space-y-4">
                  {(lead.activities || []).slice().reverse().map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        <span className="h-2 w-2 rounded-full bg-primary block"></span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.type} by <span className="text-primary">{activity.user}</span></p>
                        <p className="text-xs text-muted-foreground">{activity.details}</p>
                        <p className="text-xs text-muted-foreground">{new Date(activity.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                  {(lead.activities || []).length === 0 && <p className="text-sm text-muted-foreground">No activity recorded yet.</p>}
                </CardContent>
              </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}