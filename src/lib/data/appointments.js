import { APPOINTMENT_STATUS } from '@/lib/constants';
import { logAudit } from '@/lib/data/audit';

const getDb = () => JSON.parse(localStorage.getItem('appointments') || '[]');
const setDb = (data) => localStorage.setItem('appointments', JSON.stringify(data));

export const getAppointments = () => getDb();

export const createAppointment = (appointmentData) => {
  const appointments = getDb();
  const newAppointment = {
    id: Date.now().toString(),
    ...appointmentData,
    status: APPOINTMENT_STATUS.PENDING,
    createdAt: new Date().toISOString()
  };
  
  appointments.push(newAppointment);
  setDb(appointments);
  logAudit('CREATE_APPOINTMENT', `Created appointment for ${appointmentData.leadName}`);
  return newAppointment;
};

export const updateAppointment = (id, updates) => {
  const appointments = getDb();
  const index = appointments.findIndex(apt => apt.id === id);
  
  if (index !== -1) {
    appointments[index] = {
      ...appointments[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    setDb(appointments);
    logAudit('UPDATE_APPOINTMENT', `Updated appointment status to ${updates.status}`);
    return appointments[index];
  }
  return null;
};

export const initializeDemoAppointments = () => {
  if (getAppointments().length > 0) return;

  const demoAppointments = [
    {
      id: '1', leadId: '1', leadName: 'Sarah Johnson', title: 'Product Demo', datetime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), status: APPOINTMENT_STATUS.PENDING, notes: 'Demo of premium features', createdAt: new Date().toISOString()
    }
  ];
  setDb(demoAppointments);
};