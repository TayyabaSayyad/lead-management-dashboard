import { initializeDemoLeads } from '@/lib/data/leads';
import { initializeDemoAppointments } from '@/lib/data/appointments';
import { initializeDemoFeedback } from '@/lib/data/feedback';
import { initializeDemoNotifications } from '@/lib/data/notifications';
import { initializeDemoAuditLogs } from '@/lib/data/audit';

export { getLeads, createLead, updateLead, deleteLead, scoreLeadWithAI, addCommentToLead, addTagToLead, removeTagFromLead, getLeadRecommendations } from '@/lib/data/leads';
export { getAppointments, createAppointment, updateAppointment } from '@/lib/data/appointments';
export { getFeedback, createFeedback } from '@/lib/data/feedback';
export { getNotifications, createNotification, markNotificationAsRead } from '@/lib/data/notifications';
export { getAuditLogs, logAudit } from '@/lib/data/audit';
export { getAnalytics } from '@/lib/data/analytics';
export { LEAD_SCORES, LEAD_SOURCES, APPOINTMENT_STATUS, NOTIFICATION_TYPES, INDUSTRY_MATCHES } from '@/lib/constants';

export const initializeDemoData = () => {
  initializeDemoLeads();
  initializeDemoAppointments();
  initializeDemoFeedback();
  initializeDemoNotifications();
  initializeDemoAuditLogs();
};