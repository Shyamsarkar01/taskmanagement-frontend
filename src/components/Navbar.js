import React from 'react';
import '../styles/Navbar.css';

function Navbar({ toggleNotif, notifications }) {
  return (
    <div className="navbar">

      <h2>Dashboard</h2>

      <div className="nav-right">

        {/* 🔔 Notification */}
        <div className="bell" onClick={toggleNotif}>
          🔔 <span>{notifications.length}</span>
        </div>

        {/* 🚪 Logout */}
        <button
          onClick={() => {
            localStorage.clear();
            window.location.href = '/';
          }}
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default Navbar;