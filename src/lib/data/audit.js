const getDb = () => JSON.parse(localStorage.getItem('auditLogs') || '[]');
const setDb = (data) => localStorage.setItem('auditLogs', JSON.stringify(data));

export const getAuditLogs = () => getDb();

export const logAudit = (action, description, userId = null) => {
  const auditLogs = getDb();
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  
  const newLog = {
    id: Date.now().toString(),
    actionPerformed: action,
    description,
    performedBy: userId || currentUser.id || 'system',
    performedByName: currentUser.name || 'System',
    timestamp: new Date().toISOString()
  };
  
  auditLogs.unshift(newLog);
  setDb(auditLogs);
  return newLog;
};

export const initializeDemoAuditLogs = () => {
  if (getAuditLogs().length > 0) return;
  // No demo audit logs initially
  setDb([]);
};