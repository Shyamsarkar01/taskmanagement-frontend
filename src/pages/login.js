import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../styles/Login.css';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post('/auth/login', formData);

      // ✅ TOKEN
      localStorage.setItem('token', res.data.token);

      // ✅ ROLE
      localStorage.setItem('role', res.data.user.role);

      // 🔥 USER ID (for socket)
      localStorage.setItem('userId', res.data.user.id);

      toast.success('Login Successful 🚀');

      navigate('/dashboard');

    } catch (error) {
      toast.error(error.response?.data?.msg || 'Login Failed ❌');
    }
  };

  return (
    <div className="login-container">

      {/* LEFT */}
      <div className="login-left">
        <div className="login-left-content">
          <h1>Welcome Back 👋</h1>
          <p>
            Manage your tasks like a pro with our advanced dashboard.
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="login-right">
        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Login</h2>

          <div className="input-group">
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
            />
            <label>Email</label>
          </div>

          <div className="input-group">
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
            />
            <label>Password</label>
          </div>

          {/* 🔥 FORGOT PASSWORD */}
          <p
            style={{ textAlign: 'right', cursor: 'pointer', fontSize: '14px' }}
            onClick={() => navigate('/Resetpassword')}
          >
            Forgot Password?
          </p>

          <button type="submit">Login</button>

          <p className="switch-text">
            Don't have an account?
            <span onClick={() => navigate('/register')}>
              {' '}Register
            </span>
          </p>

        </form>
      </div>

    </div>
  );
}

export default Login;