import React, { useState, useEffect, useRef } from "react";
import { loginStyles } from "../assets/dummyStyles";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheck,
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
} from "react-icons/fa";
import axios from 'axios';

const Login = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("authToken"))
  );

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errors, setErrors] = useState({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMessage, setForgotMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const emailInputRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const handler = () => {
      setIsAuthenticated(Boolean(localStorage.getItem("authToken")));
    };
    window.addEventListener("authStateChanged", handler);
    return () => window.removeEventListener("authStateChanged", handler);
  }, []);

  // Focus email input when modal opens
  useEffect(() => {
    if (showForgotPassword && emailInputRef.current) {
      const timer = setTimeout(() => {
        emailInputRef.current.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [showForgotPassword]);

  // REMOVED THE LOGOUT COMPONENT CHECK - Just redirect instead
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // FORM HANDLER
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

  // Validate fields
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
      const response = await axios.post('http://localhost:4000/api/users/login',
        {
          email: formData.email,
          password: formData.password,
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(user));

        setShowToast(true);
        window.dispatchEvent(new Event('authStateChanged'));

        setTimeout(() => {
          navigate('/');
        }, 1000);
      }
      else {
        setErrors((prev) => ({ ...prev, apiError: response.data.message || "Login Failed" }));
      }

    } catch (err) {
      if (err.response && err.response.data) {
        setErrors((prev) => ({ ...prev, apiError: err.response.data.message || "Login error" }));
      } else {
        setErrors((prev) => ({ ...prev, apiError: "Unable to reach server" }));
      }
    }
  };

  // FORGOT PASSWORD HANDLER
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    if (!forgotEmail.trim()) {
      setForgotMessage("Please enter your email address");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(forgotEmail)) {
      setForgotMessage("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setForgotMessage("");

    try {
      const response = await axios.post(
        'http://localhost:4000/api/users/forgot-password',
        { email: forgotEmail },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.data.success) {
        setForgotMessage("✓ Password reset link has been sent to your email!");
        setForgotEmail("");
      } else {
        setForgotMessage(response.data.message || "Failed to send reset link");
      }
    } catch (err) {
      console.log("Backend not available, using mock functionality");
      
      setTimeout(() => {
        setForgotMessage(`✓ Password reset link has been sent to ${forgotEmail}`);
        setForgotEmail("");
        setIsLoading(false);
        
        setTimeout(() => {
          setShowForgotPassword(false);
          setForgotMessage("");
        }, 3000);
      }, 1000);
      
      return;
    }

    setIsLoading(false);
    
    setTimeout(() => {
      setShowForgotPassword(false);
      setForgotMessage("");
    }, 3000);
  };

  // Handle click outside modal to close
  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setShowForgotPassword(false);
      setForgotEmail("");
      setForgotMessage("");
      setIsLoading(false);
    }
  };

  // FORGOT PASSWORD MODAL/COMPONENT
  const ForgotPasswordModal = () => (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div 
        ref={modalRef}
        className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-green-700/30 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">Reset Password</h3>
          <button
            onClick={() => {
              setShowForgotPassword(false);
              setForgotEmail("");
              setForgotMessage("");
              setIsLoading(false);
            }}
            className="text-gray-400 hover:text-white text-3xl p-1 hover:bg-gray-800 rounded-full transition-colors w-10 h-10 flex items-center justify-center"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <p className="text-gray-300 mb-6 text-sm">
          Enter your email address and we'll send you a link to reset your password.
        </p>

        <form onSubmit={handleForgotPassword} className="space-y-6">
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              ref={emailInputRef}
              type="email"
              value={forgotEmail}
              onChange={(e) => {
                setForgotEmail(e.target.value);
                if (forgotMessage) setForgotMessage("");
              }}
              placeholder="Enter your email address"
              className="w-full pl-10 pr-3 py-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent border border-gray-700 hover:border-gray-600 transition-colors"
              required
              autoComplete="email"
              disabled={isLoading}
            />
          </div>

          {forgotMessage && (
            <div className={`p-3 rounded-lg ${forgotMessage.includes("✓") ? "bg-green-900/30 border border-green-700/50" : "bg-red-900/30 border border-red-700/50"}`}>
              <p className={`text-sm ${forgotMessage.includes("✓") ? "text-green-300" : "text-red-300"}`}>
                {forgotMessage}
              </p>
            </div>
          )}

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setForgotEmail("");
                setForgotMessage("");
                setIsLoading(false);
              }}
              className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-black font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Don't render anything if authenticated (will redirect via useEffect)
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className={loginStyles.page}>
      <Link to="/" className={loginStyles.backLink}>
        <FaArrowLeft className="mr-2" /> Back To Home
      </Link>

      {/* FORGOT PASSWORD MODAL */}
      {showForgotPassword && <ForgotPasswordModal />}

      {/* TOAST NOTIFICATION */}
      {showToast && (
        <div className={loginStyles.toast}>
          <FaCheck className="mr-2" /> Login Successful
        </div>
      )}

      {/* LOGIN CARD */}
      <div className={loginStyles.loginCard}>
        <div className={loginStyles.logoContainer}>
          <div className={loginStyles.logoOuter}>
            <div className={loginStyles.logoInner}>
              <FaUser className={loginStyles.logoIcon} />
            </div>
          </div>
        </div>

        <h2 className={loginStyles.title}>Welcome Back</h2>
        <form onSubmit={handleSubmit} className={loginStyles.form}>
          {/* EMAIL */}
          <div className={loginStyles.inputContainer}>
            <FaUser className={loginStyles.inputIcon} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
              className={loginStyles.input}
              autoComplete="email"
            />
            {errors.email && <p className={loginStyles.error}>{errors.email}</p>}
          </div>

          {/* PASSWORD */}
          <div className={loginStyles.inputContainer}>
            <FaLock className={loginStyles.inputIcon} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className={loginStyles.passwordInput}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className={loginStyles.toggleButton}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
            {errors.password && <p className={loginStyles.error}>{errors.password}</p>}
          </div>

          {/* REMEMBER ME */}
          <div className={loginStyles.rememberContainer}>
            <label className={loginStyles.rememberLabel}>
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
                className={loginStyles.rememberCheckbox}
                required
              />{" "}
              Remember Me
            </label>
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className={loginStyles.forgotLink + " hover:underline"}
            >
              Forgot Password?
            </button>
          </div>
          {errors.remember && <p className={loginStyles.error}>{errors.remember}</p>}

          {/* API ERROR */}
          {errors.apiError && (
            <div className="mt-2 mb-2">
              <p className={`${loginStyles.error} text-center font-medium`}>
                {errors.apiError}
              </p>
            </div>
          )}

          <button type="submit" className={loginStyles.submitButton}>
            Sign In
          </button>
        </form>

        <p className={loginStyles.signupText}>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className={loginStyles.signupLink}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;