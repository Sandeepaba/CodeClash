
import React, {
    createContext,
    useState,
    useEffect
} from 'react';

import api from '../utils/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore login session
    useEffect(() => {
        try {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } catch (error) {
            console.error('Auth error:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        } finally {
            setLoading(false);
        }
    }, []);

    // Save authenticated user
    const saveUser = (userData) => {
        setUser(userData);
        localStorage.setItem('token', userData.token);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    // REGISTER
    const register = async (userData) => {
        try {
            const { data } = await api.post(
                '/auth/register',
                userData
            );

            return data;
        } catch (error) {
            throw error;
        }
    };

    // VERIFY OTP
    const verifyOTP = async (email, otp) => {
        try {
            const { data } = await api.post(
                '/auth/verify-otp',
                { email, otp }
            );

            saveUser(data.user);

            return data;
        } catch (error) {
            throw error;
        }
    };

    // LOGIN
    const login = async (email, password) => {
        try {
            const { data } = await api.post(
                '/auth/login',
                { email, password }
            );

            saveUser(data.user);

            return data;
        } catch (error) {
            throw error;
        }
    };

    // LOGOUT
    const logout = () => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                verifyOTP,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
