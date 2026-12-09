/**
 * Placeholder service for Help Request notifications.
 * The real notifications will come from the backend via Socket.IO later.
 */
export function notifyIT(requestId) {
  console.info(`Notify Admins/Technicians: new reply on ${requestId}`);
}
