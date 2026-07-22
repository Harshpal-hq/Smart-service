import React, { createContext, useEffect, useState } from 'react';
import { socket } from '../config/socketConfig';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket disconnected');
    });

    socket.on('receive-notification', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('receive-notification');
    };
  }, []);

  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev]);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const emit = (event, data) => {
    socket.emit(event, data);
  };

  const on = (event, callback) => {
    socket.on(event, callback);
  };

  const off = (event, callback) => {
    socket.off(event, callback);
  };

  return (
    <SocketContext.Provider
      value={{
        isConnected,
        notifications,
        addNotification,
        clearNotifications,
        emit,
        on,
        off,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
