import { logAudit } from '@/lib/data/audit';

const getDb = () => JSON.parse(localStorage.getItem('feedback') || '[]');
const setDb = (data) => localStorage.setItem('feedback', JSON.stringify(data));

export const getFeedback = () => getDb();

export const createFeedback = (feedbackData) => {
  const feedbackList = getDb();
  const newFeedback = {
    id: Date.now().toString(),
    ...feedbackData,
    createdAt: new Date().toISOString()
  };
  
  feedbackList.push(newFeedback);
  setDb(feedbackList);
  logAudit('CREATE_FEEDBACK', `Added feedback for lead ${feedbackData.leadId}`);
  return newFeedback;
};

export const initializeDemoFeedback = () => {
  if (getFeedback().length > 0) return;
  // No demo feedback initially
  setDb([]);
};