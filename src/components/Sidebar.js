import React from 'react';
import '../styles/Sidebar.css';

function Sidebar({ role }) {
  return (
    <div className="sidebar">

      <h2 className="logo">TaskApp 🚀</h2>

      <ul>
        <li>Dashboard</li>

        {role === 'admin' && (
          <>
            <li>Users</li>
            <li>Tasks</li>
            <li>Reports</li>
          </>
        )}

        <li>Settings</li>
      </ul>

    </div>
  );
}

export default Sidebar;