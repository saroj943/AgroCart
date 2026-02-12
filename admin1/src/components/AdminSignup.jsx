import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { adminSignupStyles as styles } from '../assets/adminStyles.js'
import { FaArrowLeft, FaCheck, FaUser, FaLock, FaEye, FaEyeSlash, FaEnvelope } from 'react-icons/fa'
import axios from 'axios'

const AdminSignup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    secretKey: "", // Admin-specific registration key
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (!formData.secretKey) newErrors.secretKey = "Admin key is required";
    if (!formData.remember) newErrors.remember = 'You must agree to Terms and Conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const res = await axios.post(
        'http://localhost:4000/api/admin/register',
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          secretKey: formData.secretKey,
          isAdmin: true
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      if (res.data.success) {
        setShowToast(true);
        setTimeout(() => {
          navigate('/admin/login');
        }, 2000);
      } else {
        setErrors((prev) => ({ ...prev, apiError: res.data.message || 'Registration Failed' }));
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setErrors((prev) => ({ ...prev, apiError: err.response.data.message }));
      } else {
        setErrors((prev) => ({ ...prev, apiError: 'Server Error' }));
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(v => !v);
  };

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backLink}>
        <FaArrowLeft className="mr-2" /> Back To Home
      </Link>

      {showToast && (
        <div className={styles.toast}>
          <FaCheck className="mr-2" /> Admin account created successfully!
        </div>
      )}

      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.logoContainer}>
            <div className={styles.logoOuter}>
              <div className={styles.logoInner}>
                <FaUser className={styles.logoIcon} />
              </div>
            </div>
          </div>

          <h2 className={styles.title}>Create Admin Account</h2>
          <p className={styles.subtitle}>Register for admin access</p>

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Name */}
            <div>
              <div className={styles.inputContainer}>
                <FaUser className={styles.inputIcon} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  className={styles.input}
                />
              </div>
              {errors.name && <p className={styles.error}>{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <div className={styles.inputContainer}>
                <FaEnvelope className={styles.inputIcon} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  required
                  className={styles.input}
                />
              </div>
              {errors.email && <p className={styles.error}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className={styles.inputContainer}>
                <FaLock className={styles.inputIcon} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  required
                  className={styles.passwordInput}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className={styles.toggleButton}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <p className={styles.error}>{errors.password}</p>}
            </div>

            {/* Secret Key */}
            <div>
              <div className={styles.inputContainer}>
                <FaLock className={styles.inputIcon} />
                <input
                  type="password"
                  name="secretKey"
                  value={formData.secretKey}
                  onChange={handleChange}
                  placeholder="Admin Secret Key"
                  required
                  className={styles.input}
                />
              </div>
              {errors.secretKey && <p className={styles.error}>{errors.secretKey}</p>}
            </div>

            {/* API Error Message */}
            {errors.apiError && (
              <div className="mt-2 mb-2">
                <p className={`${styles.error} text-center font-medium`}>
                  {errors.apiError}
                </p>
              </div>
            )}

            {/* Terms */}
            <div className={styles.termsContainer}>
              <label className={styles.termsLabel}>
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  className={styles.termsCheckbox}
                  required
                />{" "}
                I agree to all Terms and Conditions
              </label>
            </div>
            {errors.remember && <p className={styles.error}>{errors.remember}</p>}

            {/* Submit */}
            <button type="submit" className={styles.submitButton}>
              Register as Admin
            </button>
          </form>

          <p className={styles.linkText}>
            Already have an admin account?{" "}
            <Link to="/admin/login" className={styles.link}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminSignup