import React, { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('adminUser')
        return savedUser ? JSON.parse(savedUser) : null
    })

    const login = (email, password) => {
        // Simple hardcoded admin for demo
        if (email === 'admin@example.com' && password === 'admin123') {
            const user = { email, name: 'Admin' }
            localStorage.setItem('adminUser', JSON.stringify(user))
            setUser(user)
            return true
        }
        return false
    }

    const signup = (name, email, password) => {
        const user = { email, name }
        localStorage.setItem('adminUser', JSON.stringify(user))
        setUser(user)
        return true
    }

    const logout = () => {
        localStorage.removeItem('adminUser')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    )
}