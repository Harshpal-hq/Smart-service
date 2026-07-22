import io from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
});

export const socketEvents = {
  // Server -> Client Events
  RECEIVE_NOTIFICATION: 'receive-notification',
  NEW_BOOKING: 'new-booking',
  BOOKING_ACCEPTED: 'booking-accepted',
  BOOKING_CANCELLED: 'booking-cancelled',
  BOOKING_COMPLETED: 'booking-completed',
  PAYMENT_SUCCESS: 'payment-success',
  REFUND_PROCESSED: 'refund-processed',
  PROVIDER_LOCATION: 'provider-location',

  // Client -> Server Events
  PROVIDER_ONLINE: 'provider-online',
  PROVIDER_OFFLINE: 'provider-offline',
  PROVIDER_LOCATION_SEND: 'provider-location',
};
