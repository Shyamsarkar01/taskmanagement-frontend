import React, { useEffect, useState } from 'react';
import API from '../api';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Notification from '../components/Notification';

import '../styles/Dashboard.css';
import { useNavigate } from 'react-router-dom';

function Dashboard() {

  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);

  const [roomId, setRoomId] = useState('');
  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Personal',
    status: 'Pending',
    user: '',
    roomId: ''
  });

  useEffect(() => {
    fetchTasks();
    fetchUsers();
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    const res = await API.get('/notifications', {
      headers: { Authorization: token }
    });
    setNotifications(res.data);
  };

  const fetchUsers = async () => {
    const res = await API.get('/auth/users');
    setUsers(res.data);
  };

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    const res = await API.get('/tasks', {
      headers: { Authorization: token }
    });
    setTasks(res.data);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const generateRoom = () => {
    const id = Math.random().toString(36).substring(2, 8);
    setRoomId(id);
    setFormData({ ...formData, roomId: id });
  };

  const saveTask = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    if (editId) {
      const res = await API.put(`/tasks/${editId}`, formData, {
        headers: { Authorization: token }
      });
      setTasks(tasks.map(t => t._id === editId ? res.data : t));
      setEditId(null);
    } else {
      const res = await API.post('/tasks', formData, {
        headers: { Authorization: token }
      });
      setTasks([res.data, ...tasks]);
    }

    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      category: 'Personal',
      status: 'Pending',
      user: '',
      roomId: ''
    });
  };

  const deleteTask = async (id) => {
    const token = localStorage.getItem('token');
    await API.delete(`/tasks/${id}`, {
      headers: { Authorization: token }
    });
    setTasks(tasks.filter(t => t._id !== id));
  };

  const editTask = (task) => {
    setFormData({
      ...task,
      user: task.user?._id || task.user
    });
    setEditId(task._id);
  };

  const changeStatus = async (task) => {
    const token = localStorage.getItem('token');
    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';

    const res = await API.put(`/tasks/${task._id}`, {
      ...task,
      status: newStatus
    }, {
      headers: { Authorization: token }
    });

    setTasks(tasks.map(t => t._id === task._id ? res.data : t));
  };

  const filteredTasks = tasks
    .filter(task =>
      task.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter(task =>
      filter === 'All' ? true : task.status === filter
    );

  return (
    <div className="dashboard-container">

      <Sidebar role={localStorage.getItem('role')} />

      <div className="main-content">

        <Navbar
          toggleNotif={() => setShowNotif(!showNotif)}
          notifications={notifications}
        />

        <Notification
          show={showNotif}
          notifications={notifications}
        />

        {/* 👑 ADMIN BUTTON */}
        {localStorage.getItem('role') === 'admin' && (
          <div className="admin-btn-container">
            <button
              className="admin-btn"
              onClick={() => navigate('/admin')}
            >
              👑 Admin Panel
            </button>
          </div>
        )}

        {/* 🎥 VIDEO */}
        <div className="video-section">
          <input
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />

          <button onClick={generateRoom}>
            Create Meeting
          </button>

          <button onClick={() => navigate(`/video/${roomId}`)}>
            Join 🎥
          </button>
        </div>

        {/* 🔍 SEARCH */}
        <div className="filter-bar">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>
        </div>

        {/* 👑 ADMIN FORM */}
        {localStorage.getItem('role') === 'admin' && (
          <div className="task-form">
            <form onSubmit={saveTask}>
              <input name="title" placeholder="Title"
                value={formData.title} onChange={handleChange} required />

              <input name="description" placeholder="Description"
                value={formData.description} onChange={handleChange} />

              <select name="priority" value={formData.priority} onChange={handleChange}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <select name="category" value={formData.category} onChange={handleChange}>
                <option>Personal</option>
                <option>Work</option>
                <option>Study</option>
              </select>

              <select name="user" value={formData.user} onChange={handleChange} required>
                <option value="">Select User</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>
                    {u.email}
                  </option>
                ))}
              </select>

              <input
                name="roomId"
                placeholder="Room ID"
                value={formData.roomId}
                onChange={handleChange}
              />

              <button>
                {editId ? 'Update Task' : 'Assign Task'}
              </button>
            </form>
          </div>
        )}

        {/* 📋 TASKS */}
        <div className="task-section">
          {filteredTasks.map(task => (
            <div className="task-card" key={task._id}>
              <h4>{task.title}</h4>
              <p>{task.description}</p>

              <div className="task-actions">

                {localStorage.getItem('role') === 'admin' && (
                  <>
                    <button onClick={() => editTask(task)}>Edit</button>
                    <button onClick={() => deleteTask(task._id)}>Delete</button>
                  </>
                )}

                <button onClick={() => changeStatus(task)}>
                  {task.status === 'Pending' ? 'Done' : 'Undo'}
                </button>

                {task.roomId && (
                  <button onClick={() => navigate(`/video/${task.roomId}`)}>
                    Join 🎥
                  </button>
                )}

              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;