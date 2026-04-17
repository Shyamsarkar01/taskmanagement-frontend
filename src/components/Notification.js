import React from 'react';

function Notification({ show, notifications }) {
  if (!show) return null;

  return (
    <div className="notif-dropdown">
      {notifications.length === 0 ? (
        <p>No notifications</p>
      ) : (
        notifications.map((n) => (
          <div key={n._id} className="notif-item">
            {n.message}
          </div>
        ))
      )}
    </div>
  );
}

export default Notification;