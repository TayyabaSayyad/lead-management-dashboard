import { LEAD_SCORES, LEAD_SOURCES, NOTIFICATION_TYPES, INDUSTRY_MATCHES } from '@/lib/constants';
import { logAudit } from '@/lib/data/audit';
import { createNotification } from '@/lib/data/notifications';

const getDb = () => JSON.parse(localStorage.getItem('leads') || '[]');
const setDb = (data) => localStorage.setItem('leads', JSON.stringify(data));

export const getLeads = () => getDb();

export const createLead = (leadData) => {
  const leads = getDb();
  const newLead = {
    id: Date.now().toString(),
    ...leadData,
    leadScore: LEAD_SCORES.COLD,
    aiExplanation: '',
    aiEmojiInsight: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: [],
    comments: [],
    activities: [{
      type: 'CREATED',
      timestamp: new Date().toISOString(),
      user: JSON.parse(localStorage.getItem('currentUser') || '{}').name || 'System',
      details: 'Lead created'
    }]
  };
  
  leads.push(newLead);
  setDb(leads);
  logAudit('CREATE_LEAD', `Created lead: ${newLead.name}`);
  return newLead;
};

export const updateLead = (id, updates) => {
  const leads = getDb();
  const index = leads.findIndex(lead => lead.id === id);
  
  if (index !== -1) {
    const oldLead = { ...leads[index] };
    leads[index] = {
      ...leads[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    if (!leads[index].activities) leads[index].activities = [];
    leads[index].activities.push({
      type: 'UPDATED',
      timestamp: new Date().toISOString(),
      user: JSON.parse(localStorage.getItem('currentUser') || '{}').name || 'System',
      details: `Lead details updated. Changed fields: ${Object.keys(updates).join(', ')}`
    });

    setDb(leads);
    logAudit('UPDATE_LEAD', `Updated lead: ${leads[index].name}`);
    return leads[index];
  }
  return null;
};

export const deleteLead = (id) => {
  const leads = getDb();
  const leadToDelete = leads.find(lead => lead.id === id);
  const filteredLeads = leads.filter(lead => lead.id !== id);
  
  setDb(filteredLeads);
  if (leadToDelete) {
    logAudit('DELETE_LEAD', `Deleted lead: ${leadToDelete.name}`);
  }
  return true;
};

export const scoreLeadWithAI = (leadId) => {
  const leads = getDb();
  const lead = leads.find(l => l.id === leadId);
  if (!lead) return null;

  let score = 0;
  const reasons = [];
  let emojiInsight = '';

  if (lead.formSubmittedWithin60s) { score += 3; reasons.push('+3: Submitted within 60 seconds'); emojiInsight += '⚡️'; }
  if (lead.engagementNotes && lead.engagementNotes.split(' ').length > 20) { score += 2; reasons.push('+2: Engagement notes > 20 words'); emojiInsight += '📝'; }
  if (INDUSTRY_MATCHES.some(type => lead.businessType?.toLowerCase().includes(type))) { score += 2; reasons.push('+2: Industry match (gyms, salons, clinics)'); emojiInsight += '🎯'; }
  if ([LEAD_SOURCES.REFERRAL, LEAD_SOURCES.INSTAGRAM_DM].includes(lead.leadSource)) { score += 1; reasons.push('+1: Lead source is Referral or Instagram DM'); emojiInsight += '🤝'; }
  // Assuming appointmentScheduled means within 5 mins for this logic
  if (lead.appointmentScheduled) { score += 1; reasons.push('+1: Scheduled appointment within 5 mins'); emojiInsight += '🗓️'; }
  if (lead.respondedToFollowup) { score += 1; reasons.push('+1: Responded to follow-up'); emojiInsight += '💬'; }
  if (lead.noResponse3Days) { score -= 2; reasons.push('-2: No response for 3+ days'); }
  if (!lead.phone || !lead.email) { score -= 1; reasons.push('-1: Missing/invalid phone/email'); }

  let leadScoreCategory;
  let actionSuggestion = '';
  if (score >= 8) {
    leadScoreCategory = LEAD_SCORES.HOT;
    actionSuggestion = '🔥 Hot Lead! Notify agent and suggest Zoom demo.';
    emojiInsight = `🔥 ${emojiInsight} High intent!`;
  } else if (score >= 5) {
    leadScoreCategory = LEAD_SCORES.WARM;
    actionSuggestion = '🌡️ Warm Lead. Add to nurturing sequence.';
    emojiInsight = `🌡️ ${emojiInsight} Good potential.`;
  } else {
    leadScoreCategory = LEAD_SCORES.COLD;
    actionSuggestion = '❄️ Cold Lead. Schedule automatic follow-up.';
    emojiInsight = `❄️ ${emojiInsight} Needs nurturing.`;
  }
  
  const aiExplanation = `AI Score: ${score}\n\nFactors:\n${reasons.join('\n')}\n\nSuggestion: ${actionSuggestion}`;
  
  const updatedLead = updateLead(leadId, {
    leadScore: leadScoreCategory,
    aiExplanation,
    aiEmojiInsight: emojiInsight.trim(),
    lastScoredAt: new Date().toISOString()
  });

  if (updatedLead && updatedLead.activities) {
    updatedLead.activities.push({
      type: 'SCORED',
      timestamp: new Date().toISOString(),
      user: 'AI Engine',
      details: `Lead scored as ${leadScoreCategory}. Score: ${score}`
    });
    updateLead(leadId, { activities: updatedLead.activities });
  }
  
  createNotification({
    type: NOTIFICATION_TYPES.AI_UPDATE,
    title: 'Lead Scored by AI',
    message: `${lead.name} scored as ${leadScoreCategory}. ${actionSuggestion}`,
    leadId
  });
  
  return updatedLead;
};

export const addCommentToLead = (leadId, commentText) => {
  const lead = updateLead(leadId, {}); // to get current lead data
  if (!lead) return null;

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const newComment = {
    id: Date.now().toString(),
    text: commentText,
    user: currentUser.name || 'System',
    userId: currentUser.id || 'system',
    timestamp: new Date().toISOString()
  };

  const comments = lead.comments ? [...lead.comments, newComment] : [newComment];
  
  const updatedLead = updateLead(leadId, { comments });

  if (updatedLead && updatedLead.activities) {
    updatedLead.activities.push({
      type: 'COMMENT_ADDED',
      timestamp: new Date().toISOString(),
      user: currentUser.name || 'System',
      details: `Comment added: "${commentText.substring(0,30)}..."`
    });
    updateLead(leadId, { activities: updatedLead.activities });
  }
  return updatedLead;
};

export const addTagToLead = (leadId, tagName) => {
  const lead = updateLead(leadId, {});
  if (!lead) return null;

  const tags = lead.tags ? [...lead.tags] : [];
  if (!tags.includes(tagName)) {
    tags.push(tagName);
  }
  
  const updatedLead = updateLead(leadId, { tags });

  if (updatedLead && updatedLead.activities) {
    updatedLead.activities.push({
      type: 'TAG_ADDED',
      timestamp: new Date().toISOString(),
      user: JSON.parse(localStorage.getItem('currentUser') || '{}').name || 'System',
      details: `Tag added: ${tagName}`
    });
    updateLead(leadId, { activities: updatedLead.activities });
  }
  return updatedLead;
};

export const removeTagFromLead = (leadId, tagName) => {
  const lead = updateLead(leadId, {});
  if (!lead) return null;

  const tags = lead.tags ? lead.tags.filter(tag => tag !== tagName) : [];
  
  const updatedLead = updateLead(leadId, { tags });

   if (updatedLead && updatedLead.activities) {
    updatedLead.activities.push({
      type: 'TAG_REMOVED',
      timestamp: new Date().toISOString(),
      user: JSON.parse(localStorage.getItem('currentUser') || '{}').name || 'System',
      details: `Tag removed: ${tagName}`
    });
    updateLead(leadId, { activities: updatedLead.activities });
  }
  return updatedLead;
};

export const getLeadRecommendations = () => {
  const leads = getLeads();
  // Simple recommendation: Hot leads, most recently updated/scored
  return leads
    .filter(lead => lead.leadScore === LEAD_SCORES.HOT)
    .sort((a, b) => new Date(b.lastScoredAt || b.updatedAt) - new Date(a.lastScoredAt || a.updatedAt))
    .slice(0, 5);
};

export const initializeDemoLeads = () => {
  if (getLeads().length > 0) return;

  const demoLeadsData = [
    {
      id: '1', name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1-555-0123', company: 'FitLife Gym', businessType: 'gym', leadSource: LEAD_SOURCES.REFERRAL, engagementNotes: 'Very interested in our premium package. Asked detailed questions about pricing and implementation timeline. Seems ready to move forward.', formSubmittedWithin60s: false, appointmentScheduled: true, respondedToFollowup: true, noResponse3Days: false, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date().toISOString(), tags: ['VIP', 'Fitness'], comments: [{id: 'c1', text: 'Follow up next week.', user: 'Admin User', timestamp: new Date().toISOString()}], activities: [{type: 'CREATED', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), user: 'System', details: 'Lead created'}]
    },
    {
      id: '2', name: 'Mike Chen', email: 'mike@techstartup.com', phone: '+1-555-0124', company: 'TechStartup Inc', businessType: 'technology', leadSource: LEAD_SOURCES.WEBSITE, engagementNotes: 'Interested but needs to discuss with team first.', formSubmittedWithin60s: true, appointmentScheduled: false, respondedToFollowup: true, noResponse3Days: false, createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date().toISOString(), tags: ['Tech', 'Follow-up'], activities: [{type: 'CREATED', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), user: 'System', details: 'Lead created'}]
    },
    {
      id: '3', name: 'Emma Davis', email: 'emma@beautysalon.com', phone: '', company: 'Luxe Beauty Salon', businessType: 'salon', leadSource: LEAD_SOURCES.INSTAGRAM_DM, engagementNotes: 'Initial inquiry about services.', formSubmittedWithin60s: false, appointmentScheduled: false, respondedToFollowup: false, noResponse3Days: true, createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date().toISOString(), tags: ['Beauty', 'Needs Contact'], activities: [{type: 'CREATED', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), user: 'System', details: 'Lead created'}]
    }
  ];
  
  const scoredDemoLeads = demoLeadsData.map(lead => {
    const scored = scoreLeadWithAI(lead.id); // This will use the existing lead data to score
    return { ...lead, ...scored }; // Merge original with scored data
  });
  
  setDb(scoredDemoLeads); // Save the fully populated and scored leads
};