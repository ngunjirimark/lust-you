import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/RegisterScreen.css';

const RegisterScreen = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: '',
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password || !formData.age || !formData.gender) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.age < 18) {
      setError('You must be at least 18 years old');
      return;
    }

    setLoading(true);
    const { confirmPassword, ...userData } = formData;
    const result = await register(userData);
    setLoading(false);

    if (result.success) {
      navigate('/discover');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="register-container">
      <div className="register-content">
        <div className="register-header">
          <h1 className="register-title">Create Account</h1>
          <p className="register-subtitle">Join LustYou today</p>
        </div>

        <form className="register-form" onSubmit={handleRegister}>
          {error && <div className="error-message">{error}</div>}
          
          <input
            type="text"
            name="name"
            className="register-input"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
          />
          
          <input
            type="email"
            name="email"
            className="register-input"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
          />
          
          <input
            type="password"
            name="password"
            className="register-input"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          
          <input
            type="password"
            name="confirmPassword"
            className="register-input"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
          />
          
          <input
            type="number"
            name="age"
            className="register-input"
            placeholder="Age"
            value={formData.age}
            onChange={handleChange}
            min="18"
            max="100"
          />
          
          <select
            name="gender"
            className="register-input"
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          
          <textarea
            name="bio"
            className="register-textarea"
            placeholder="Tell us about yourself (optional)"
            value={formData.bio}
            onChange={handleChange}
            rows="3"
          />

          <button
            type="submit"
            className={`register-button ${loading ? 'disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <Link to="/login" className="register-link">
            Already have an account? Sign In
          </Link>
        </form>
      </div>
    </div>
  );
};

export default RegisterScreen;