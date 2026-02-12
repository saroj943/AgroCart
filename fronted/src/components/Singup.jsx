import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupStyles } from "../assets/dummyStyles";
import {
  FaArrowLeft,
  FaCheck,
  FaEnvelope,
  FaLock,
  FaUser,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import axios from 'axios';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
        navigate("/login");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showToast, navigate]);

  // Handle form input changes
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

  // Validate fields
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (!formData.remember) newErrors.remember = 'You must agree to Terms and Conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const res = await axios.post(
        'http://localhost:4000/api/users/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      },
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (res.data.success) {
        setShowToast(true);
      }
      else {
        // Show API error message
        setErrors((prev) => ({ ...prev, apiError: res.data.message || 'Registration Failed' }));
      }
    } catch (err) {
      if (err.response && err.response.data) {
        // Show API error message in the form
        setErrors((prev) => ({ ...prev, apiError: err.response.data.message }));
      } else {
        setErrors((prev) => ({ ...prev, apiError: 'Server Error' }));
      }
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(v => !v);
  };

  return (
    <div className={signupStyles.page}>
      <Link to="/login" className={signupStyles.backLink}>
        <FaArrowLeft className="mr-2" /> Back To Login
      </Link>

      {showToast && (
        <div className={signupStyles.toast}>
          <FaCheck className="mr-2" />
          Account created successfully!
        </div>
      )}

      {/* Signup Card */}
      <div className={signupStyles.signupCard}>
        <div className={signupStyles.logoContainer}>
          <div className={signupStyles.logoOuter}>
            <div className={signupStyles.logoInner}>
              <FaUser className={signupStyles.logoIcon} />
            </div>
          </div>
        </div>

        <h2 className={signupStyles.title}>Create Account</h2>

        <form onSubmit={handleSubmit} className={signupStyles.form}>
          {/* Name */}
          <div className={signupStyles.inputContainer}>
            <FaUser className={signupStyles.inputIcon} />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Full Name"
              required
              className={signupStyles.input}
            />
          </div>

          {/* Email */}
          <div className={signupStyles.inputContainer}>
            <FaEnvelope className={signupStyles.inputIcon} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
              className={signupStyles.input}
            />
          </div>

          {/* Password */}
          <div className={signupStyles.inputContainer}>
            <FaLock className={signupStyles.inputIcon} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className={signupStyles.passwordInput}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className={signupStyles.toggleButton}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {/* Password Error - minimal space reserved */}
          <div className="min-h-[20px] mt-1">
            {errors.password && (
              <p className={signupStyles.error}>{errors.password}</p>
            )}
          </div>

          {/* API Error Message */}
          {errors.apiError && (
            <div className="mt-2 mb-2">
              <p className={`${signupStyles.error} text-center font-medium`}>
                {errors.apiError}
              </p>
            </div>
          )}

          {/* Terms */}
          <div className={signupStyles.termsContainer}>
            <label className={signupStyles.termsLabel}>
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
                className={signupStyles.termsCheckbox}
                required
              />{" "}
              I agree to all Terms and Conditions
            </label>
          </div>
          {/* Terms Error - minimal space reserved */}
          <div className="min-h-[20px] -mt-2 mb-1">
            {errors.remember && (
              <p className={signupStyles.error}>{errors.remember}</p>
            )}
          </div>

          {/* Submit */}
          <button type="submit" className={signupStyles.submitButton}>
            Sign Up
          </button>
        </form>

        <p className={signupStyles.signinText}>
          Already have an account?{" "}
          <Link to="/login" className={signupStyles.signinLink}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;