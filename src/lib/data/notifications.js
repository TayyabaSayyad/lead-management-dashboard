import { NOTIFICATION_TYPES } from '@/lib/constants';

const getDb = () => JSON.parse(localStorage.getItem('notifications') || '[]');
const setDb = (data) => localStorage.setItem('notifications', JSON.stringify(data));

export const getNotifications = () => getDb();

export const createNotification = (notificationData) => {
  const notifications = getDb();
  const newNotification = {
    id: Date.now().toString(),
    ...notificationData,
    read: false,
    createdAt: new Date().toISOString()
  };
  
  notifications.unshift(newNotification);
  setDb(notifications);
  return newNotification;
};

export const markNotificationAsRead = (id) => {
  const notifications = getDb();
  const index = notifications.findIndex(n => n.id === id);
  
  if (index !== -1) {
    notifications[index].read = true;
    setDb(notifications);
    return notifications[index];
  }
  return null;
};

export const initializeDemoNotifications = () => {
  if (getNotifications().length > 0) return;

  const demoNotifications = [
    { id: '1', type: NOTIFICATION_TYPES.AI_UPDATE, title: 'Lead Scored', message: 'Sarah Johnson scored as Hot', read: false, createdAt: new Date().toISOString() },
    { id: '2', type: NOTIFICATION_TYPES.REMINDER, title: 'Appointment Reminder', message: 'Product demo with Sarah Johnson tomorrow', read: false, createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString() }
  ];
  setDb(demoNotifications);
};