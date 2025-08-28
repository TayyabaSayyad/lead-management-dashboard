
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, Clock, User, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { getAppointments, updateAppointment, APPOINTMENT_STATUS } from '@/lib/database';

export function AppointmentsPage({ user }) {
  const [appointments, setAppointments] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = () => {
    const allAppointments = getAppointments();
    setAppointments(allAppointments);
  };

  const handleCreateAppointment = () => {
    toast({
      title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
    });
  };

  const handleUpdateStatus = (appointmentId, newStatus) => {
    updateAppointment(appointmentId, { status: newStatus });
    loadAppointments();
    toast({
      title: "Appointment updated",
      description: `Status changed to ${newStatus}`,
    });
  };

  const getBadgeVariant = (status) => {
    switch (status) {
      case APPOINTMENT_STATUS.COMPLETED:
        return 'default';
      case APPOINTMENT_STATUS.PENDING:
        return 'secondary';
      case APPOINTMENT_STATUS.CANCELLED:
        return 'destructive';
      case APPOINTMENT_STATUS.RESCHEDULED:
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case APPOINTMENT_STATUS.COMPLETED:
        return 'text-green-400';
      case APPOINTMENT_STATUS.PENDING:
        return 'text-yellow-400';
      case APPOINTMENT_STATUS.CANCELLED:
        return 'text-red-400';
      case APPOINTMENT_STATUS.RESCHEDULED:
        return 'text-blue-400';
      default:
        return 'text-gray-400';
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
          <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Appointments</h1>
            <p className="text-muted-foreground">Manage your scheduled appointments</p>
          </div>
        </div>

        <Button
          onClick={handleCreateAppointment}
          className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Schedule Appointment
        </Button>
      </motion.div>

      {appointments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center py-12"
        >
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No appointments scheduled</h3>
          <p className="text-muted-foreground mb-4">
            Schedule your first appointment to get started
          </p>
          <Button
            onClick={handleCreateAppointment}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Appointment
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {appointments.map((appointment, index) => (
            <motion.div
              key={appointment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <Card className="glass-card border-slate-700/50 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{appointment.title}</CardTitle>
                    <Badge variant={getBadgeVariant(appointment.status)}>
                      {appointment.status}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{appointment.leadName}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(appointment.datetime).toLocaleString()}</span>
                  </div>

                  {appointment.notes && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Notes</p>
                      <p className="text-sm">{appointment.notes}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-700/50">
                    {Object.values(APPOINTMENT_STATUS).map((status) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateStatus(appointment.id, status)}
                        className={`text-xs ${
                          appointment.status === status 
                            ? 'bg-slate-700' 
                            : 'hover:bg-slate-800'
                        }`}
                        disabled={appointment.status === status}
                      >
                        {status}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
