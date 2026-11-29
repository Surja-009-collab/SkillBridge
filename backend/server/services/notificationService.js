import Notification from '../models/Notification.js';

// Creates a real notification record tied to a user and a real event.
// Failures here should never break the calling request, so they're swallowed and logged.
export const createNotification = async (userId, message, type = 'system') => {
  try {
    return await Notification.create({ userId, message, type });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};
