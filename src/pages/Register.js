import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../styles/Register.css';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user' // ✅ default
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
      await API.post('/auth/register', formData);

      toast.success('Registration Successful 🎉');
      navigate('/');

    } catch (error) {
      toast.error('Registration Failed ❌');
    }
  };

  return (
    <div className="register-container">

      {/* LEFT */}
      <div className="register-left">
        <div className="register-left-content">
          <h1>Create Account 🚀</h1>
          <p>
            Join us and manage your tasks efficiently with modern tools.
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="register-right">
        <form className="register-form" onSubmit={handleSubmit}>
          <h2>Register</h2>

          <div className="input-group">
            <input type="text" name="name" required onChange={handleChange} />
            <label>Name</label>
          </div>

          <div className="input-group">
            <input type="email" name="email" required onChange={handleChange} />
            <label>Email</label>
          </div>

          <div className="input-group">
            <input type="password" name="password" required onChange={handleChange} />
            <label>Password</label>
          </div>

          {/* 👑 ROLE SELECT */}
          <div className="input-group">
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <label>Role</label>
          </div>

          <button type="submit">Register</button>

          <p className="switch-text">
            Already have an account?
            <span onClick={() => navigate('/')}> Login</span>
          </p>
        </form>
      </div>

    </div>
  );
}

export default Register;