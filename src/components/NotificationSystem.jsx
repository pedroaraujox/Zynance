import React, { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useGoals } from '../context/GoalsContext';
import './NotificationSystem.css';

const NotificationSystem = () => {
  const { transactions } = useTransactions();
  const { goals } = useGoals();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const newNotifications = [];

    // Verificar metas próximas do prazo
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    goals.forEach(goal => {
      const targetDate = new Date(goal.targetDate);
      if (targetDate <= thirtyDaysFromNow && targetDate >= today && !goal.completed) {
        const daysLeft = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
        newNotifications.push({
          id: `goal-${goal.id}`,
          type: 'warning',
          title: 'Meta próxima do prazo',
          message: `A meta "${goal.name}" vence em ${daysLeft} dias`,
          timestamp: new Date().toISOString()
        });
      }
    });

    // Verificar metas vencidas
    goals.forEach(goal => {
      const targetDate = new Date(goal.targetDate);
      if (targetDate < today && !goal.completed) {
        newNotifications.push({
          id: `goal-overdue-${goal.id}`,
          type: 'error',
          title: 'Meta vencida',
          message: `A meta "${goal.name}" está vencida`,
          timestamp: new Date().toISOString()
        });
      }
    });

    setNotifications(newNotifications);
  }, [transactions, goals]);

  const dismissNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="notification-system">
      {notifications.map(notification => (
        <div key={notification.id} className={`notification notification-${notification.type}`}>
          <div className="notification-content">
            <h4>{notification.title}</h4>
            <p>{notification.message}</p>
          </div>
          <button 
            className="notification-dismiss"
            onClick={() => dismissNotification(notification.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationSystem;