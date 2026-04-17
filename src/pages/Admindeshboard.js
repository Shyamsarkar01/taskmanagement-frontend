import React, { useEffect, useState } from 'react';
import API from '../api';
import '../styles/Admin.css';

function AdminDashboard() {

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState('');

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Work',
    user: '',
    roomId: '' // 🎥 NEW
  });

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  // 📊 TASKS
  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');

      const res = await API.get('/tasks', {
        headers: { Authorization: token }
      });

      setTasks(res.data);

      const total = res.data.length;
      const pending = res.data.filter(t => t.status === 'Pending').length;
      const completed = res.data.filter(t => t.status === 'Completed').length;

      setStats({ total, pending, completed });

    } catch (error) {
      console.log(error);
    }
  };

  // 👥 USERS
  const fetchUsers = async () => {
    const res = await API.get('/auth/users');
    setUsers(res.data);
  };

  // ✏️ INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 🎥 ROOM GENERATE
  const generateRoom = () => {
    const id = Math.random().toString(36).substring(2, 8);
    setFormData({ ...formData, roomId: id });
  };

  // ➕ CREATE TASK
  const createTask = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    const res = await API.post('/tasks', formData, {
      headers: { Authorization: token }
    });

    setTasks([res.data, ...tasks]);

    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      category: 'Work',
      user: '',
      roomId: ''
    });
  };

  // ❌ DELETE
  const deleteTask = async (id) => {
    const token = localStorage.getItem('token');

    await API.delete(`/tasks/${id}`, {
      headers: { Authorization: token }
    });

    setTasks(tasks.filter(t => t._id !== id));
  };

  // 🔄 STATUS
  const toggleStatus = async (task) => {
    const token = localStorage.getItem('token');

    const newStatus =
      task.status === 'Pending' ? 'Completed' : 'Pending';

    const res = await API.put(`/tasks/${task._id}`, {
      ...task,
      status: newStatus
    }, {
      headers: { Authorization: token }
    });

    setTasks(tasks.map(t => t._id === task._id ? res.data : t));
  };

  // 🔍 FILTER
  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-container">

      {/* SIDEBAR */}
      <div className="admin-sidebar">
        <h2>Admin 👑</h2>
        <ul>
          <li>Dashboard</li>
          <li>Users</li>
          <li>Tasks</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="admin-main">

        <h2>Dashboard Overview 🚀</h2>

        {/* 📊 STATS */}
        <div className="stats-grid">
          <div className="card total">Total: {stats.total}</div>
          <div className="card pending">Pending: {stats.pending}</div>
          <div className="card completed">Completed: {stats.completed}</div>
        </div>

        {/* 🔍 SEARCH */}
        <input
          className="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* ➕ CREATE TASK */}
        <div className="task-form">
          <h3>Assign Task</h3>

          <form onSubmit={createTask}>
            <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
            <input name="description" placeholder="Description" value={formData.description} onChange={handleChange} />

            <select name="priority" value={formData.priority} onChange={handleChange}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <select name="category" value={formData.category} onChange={handleChange}>
              <option>Work</option>
              <option>Personal</option>
              <option>Study</option>
            </select>

            <select name="user" value={formData.user} onChange={handleChange} required>
              <option value="">Select User</option>
              {users.map(u => (
                <option key={u._id} value={u._id}>{u.email}</option>
              ))}
            </select>

            {/* 🎥 ROOM */}
            <div className="room-box">
              <input
                name="roomId"
                placeholder="Room ID"
                value={formData.roomId}
                onChange={handleChange}
              />
              <button type="button" onClick={generateRoom}>
                Generate 🎥
              </button>
            </div>

            <button type="submit">Assign Task</button>
          </form>
        </div>

        {/* 👥 USERS */}
        <div className="users-section">
          <h3>All Users</h3>
          {users.map(u => (
            <div key={u._id} className="user-card">
              {u.email}
            </div>
          ))}
        </div>

        {/* 📋 TASKS */}
        <div className="task-section">
          <h3>All Tasks</h3>

          {filteredTasks.map(task => (
            <div key={task._id} className="task-card">
              <h4>{task.title}</h4>
              <p>{task.description}</p>

              <div className="task-info">
                <span>{task.priority}</span>
                <span>{task.category}</span>
                <span>{task.status}</span>
                <span>{task.user?.email}</span>
              </div>

              <div className="task-actions">
                <button onClick={() => toggleStatus(task)}>
                  Toggle Status
                </button>

                {task.roomId && (
                  <button onClick={() => window.location.href = `/video/${task.roomId}`}>
                    Join 🎥
                  </button>
                )}

                <button onClick={() => deleteTask(task._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;