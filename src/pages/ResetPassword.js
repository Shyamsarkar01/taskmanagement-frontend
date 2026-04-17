import React, { useState } from 'react';
import API from '../api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import '../styles/Resetpassword.css';

function ResetPassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    newPassword: ''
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
      await API.post('/auth/reset-password', formData);
      toast.success('Password reset successful 🔐');

      navigate('/'); // login page
    } catch (error) {
      toast.error(error.response?.data?.msg || 'Error ❌');
    }
  };

  return (
    <div className="reset-container">

      {/* LEFT */}
      <div className="reset-left">
        <div className="reset-left-content">
          <h1>Reset Password 🔐</h1>
          <p>Secure your account with a new password.</p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="reset-right">
        <form className="reset-form" onSubmit={handleSubmit}>
          <h2>Reset</h2>

          <div className="input-group">
            <input
              type="email"
              name="email"
              required
              onChange={handleChange}
            />
            <label>Email</label>
          </div>

          <div className="input-group">
            <input
              type="password"
              name="newPassword"
              required
              onChange={handleChange}
            />
            <label>New Password</label>
          </div>

          <button type="submit">Reset Password</button>

          <p className="switch-text">
            Back to Login?
            <span onClick={() => navigate('/')}> Login</span>
          </p>

        </form>
      </div>

    </div>
  );
}

export default ResetPassword;