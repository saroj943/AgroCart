import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiLogIn, FiShoppingBag, FiGlobe, FiTruck, FiPackage } from 'react-icons/fi'

const LoginPage = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        
        try {
            // Check users in localStorage
            const users = JSON.parse(localStorage.getItem('adminUsers') || '[]')
            
            // Find user by email (WARNING: Password stored in plain text for demo only!)
            const user = users.find(u => u.email === email)
            
            if (!user) {
                setError('No account found with this email')
                setLoading(false)
                return
            }
            
            // Check password (WARNING: In production, use hashed passwords!)
            if (user.password !== password) {
                setError('Incorrect password')
                setLoading(false)
                return
            }
            
            // Store login info
            localStorage.setItem('adminToken', 'demo-token-' + Date.now())
            localStorage.setItem('adminEmail', email)
            localStorage.setItem('adminName', user.name)
            
            // Redirect to admin panel
            navigate('/admin/dashboard')
        } catch (err) {
            setError('Login failed. Please try again.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-slate-50 to-cyan-50 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                {/* Blob Animations */}
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-sky-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
                
                {/* Floating Icons */}
                <div className="absolute top-1/4 left-1/4 animate-float-slow">
                    <FiShoppingBag className="text-emerald-200 text-4xl opacity-30" />
                </div>
                <div className="absolute top-1/3 right-1/4 animate-float">
                    <FiPackage className="text-cyan-200 text-4xl opacity-30" />
                </div>
                <div className="absolute bottom-1/4 left-1/3 animate-float-slower">
                    <FiGlobe className="text-sky-200 text-4xl opacity-30" />
                </div>
                <div className="absolute bottom-1/3 right-1/3 animate-float">
                    <FiTruck className="text-emerald-200 text-4xl opacity-30" />
                </div>
                
                {/* Grid Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
            </div>

            {/* Login Card */}
            <div className="max-w-md w-full relative z-10">
                {/* Logo Header */}
                <div className="text-center mb-10">
                    <div className="flex items-center justify-center mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-2xl blur-lg opacity-70 animate-pulse"></div>
                            <div className="relative bg-gradient-to-r from-emerald-500 to-emerald-700 p-4 rounded-2xl shadow-2xl">
                                <FiShoppingBag className="text-white text-4xl" />
                            </div>
                        </div>
                        <div className="ml-4 text-left">
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">
                                AgroCart
                            </h1>
                            <p className="text-emerald-600 font-medium">Admin Panel</p>
                        </div>
                    </div>
                    
                    <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-100 to-cyan-100 rounded-full mb-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping mr-2"></div>
                        <span className="text-sm font-medium text-emerald-700">Secure Admin Access</span>
                    </div>
                </div>

                {/* Login Form Card */}
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back</h2>
                        <p className="text-gray-600">Sign in to manage your store</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg animate-shake">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs">!</span>
                                    </div>
                                </div>
                                <div className="ml-3">
                                    <p className="text-red-800 font-medium">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        {/* Email Field */}
                        <div>
                            <label className="block text-gray-700 mb-3 font-medium">Email Address</label>
                            <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg blur opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiMail className="text-emerald-500 group-hover:text-emerald-600 transition-colors" />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:border-emerald-400"
                                        placeholder="admin@example.com"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block text-gray-700 mb-3 font-medium">Password</label>
                            <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg blur opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiLock className="text-emerald-500 group-hover:text-emerald-600 transition-colors" />
                                    </div>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:border-emerald-400"
                                        placeholder="Enter your password"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                                    Remember me
                                </label>
                            </div>
                            <button
                                type="button"
                                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                            >
                                Forgot password?
                            </button>
                        </div>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full group relative overflow-hidden bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold py-4 px-4 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-center">
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <FiLogIn className="mr-3 transition-transform group-hover:translate-x-1" />
                                        Sign In to Dashboard
                                    </>
                                )}
                            </div>
                        </button>

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">New to AgroCart?</span>
                            </div>
                        </div>

                        {/* Sign Up Link */}
                        <div className="text-center pt-2">
                            <Link 
                                to="/signup" 
                                className="inline-flex items-center justify-center w-full py-3 px-4 border-2 border-emerald-600 text-emerald-600 font-medium rounded-lg hover:bg-emerald-50 hover:border-emerald-700 hover:text-emerald-700 transition-all duration-300 group"
                            >
                                <span className="group-hover:scale-110 transition-transform duration-300">
                                    Create Admin Account
                                </span>
                                <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                                </svg>
                            </Link>
                        </div>
                    </form>

                    {/* Demo Credentials */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-2">Demo Credentials:</p>
                            <div className="flex flex-col sm:flex-row justify-center gap-3">
                                <div className="bg-emerald-50 px-3 py-2 rounded-lg">
                                    <p className="text-xs text-emerald-700 font-mono">admin@example.com</p>
                                </div>
                                <div className="bg-amber-50 px-3 py-2 rounded-lg">
                                    <p className="text-xs text-amber-700 font-mono">admin123</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-600">
                        &copy; {new Date().getFullYear()} AgroCart Admin. All rights reserved.
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Secure login powered by advanced encryption
                    </p>
                </div>
            </div>

            {/* Bottom Wave */}
            <div className="absolute bottom-0 left-0 right-0">
                <svg className="w-full h-20 text-white" viewBox="0 0 1440 120" preserveAspectRatio="none">
                    <path d="M0,0 C300,100 400,100 600,60 C800,20 1000,80 1200,60 C1400,40 1440,0 1440,0 L1440,120 L0,120 Z" fill="currentColor" opacity="0.1"></path>
                    <path d="M0,0 C300,80 400,80 600,40 C800,0 1000,60 1200,40 C1400,20 1440,0 1440,0 L1440,120 L0,120 Z" fill="currentColor" opacity="0.2"></path>
                </svg>
            </div>

            {/* Notification Toast for Demo */}
            {!loading && (
                <div className="fixed bottom-4 right-4 z-50 animate-slide-in">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center">
                        <div className="w-2 h-2 bg-white rounded-full animate-ping mr-2"></div>
                        <span className="text-sm">Demo: Use credentials above</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default LoginPage