import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { adminLoginStyles as styles } from '../assets/adminStyles.js'
import { FaArrowLeft, FaCheck, FaUser, FaLock, FaEye, FaEyeSlash, FaEnvelope } from 'react-icons/fa'
import axios from 'axios'

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
    if (errors.apiError) {
      setErrors((prev) => ({ ...prev, apiError: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.password) newErrors.password = "Password is required";
    if (!formData.remember) newErrors.remember = "You must agree to terms and conditions";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setErrors({});
    
    if (!validate()) return;

    try {
      // Using admin login endpoint
      const response = await axios.post('http://localhost:4000/api/admin/login',
        {
          email: formData.email,
          password: formData.password,
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      if (response.data.success) {
        const { token, admin } = response.data;
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminData', JSON.stringify(admin));
        localStorage.setItem('isAdmin', 'true');

        setShowToast(true);
        
        setTimeout(() => {
          navigate('/admin/add-item');
        }, 1000);
      } else {
        setErrors((prev) => ({ ...prev, apiError: response.data.message || "Login Failed" }));
      }

    } catch (err) {
      console.error('Login error:', err);
      if (err.response && err.response.data) {
        setErrors((prev) => ({ ...prev, apiError: err.response.data.message || "Invalid credentials" }));
      } else {
        setErrors((prev) => ({ ...prev, apiError: "Unable to reach server" }));
      }
    }
  };

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backLink}>
        <FaArrowLeft className="mr-2" /> Back To Home
      </Link>

      {showToast && (
        <div className={styles.toast}>
          <FaCheck className="mr-2" /> Login Successful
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

          <h2 className={styles.title}>Admin Login</h2>
          <p className={styles.subtitle}>Access the admin dashboard</p>

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* EMAIL */}
            <div>
              <div className={styles.inputContainer}>
                <FaEnvelope className={styles.inputIcon} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Admin Email"
                  required
                  className={styles.input}
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className={styles.error}>{errors.email}</p>}
            </div>

            {/* PASSWORD */}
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
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className={styles.toggleButton}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <p className={styles.error}>{errors.password}</p>}
            </div>

            {/* REMEMBER ME */}
            <div className={styles.rememberContainer}>
              <label className={styles.rememberLabel}>
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  className={styles.rememberCheckbox}
                  required
                />{" "}
                Remember Me
              </label>
            </div>
            {errors.remember && <p className={styles.error}>{errors.remember}</p>}

            {/* API ERROR */}
            {errors.apiError && (
              <div className="mt-2 mb-2">
                <p className={`${styles.error} text-center font-medium`}>
                  {errors.apiError}
                </p>
              </div>
            )}

            <button type="submit" className={styles.submitButton}>
              Sign In as Admin
            </button>
          </form>

          <p className={styles.linkText}>
            Don&apos;t have an admin account?{" "}
            <Link to="/admin/signup" className={styles.link}>
              Contact Administrator
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin