
import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/authContext.jsx';
import { useNavigate, Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');

    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const { register, verifyOTP } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');
        setSuccess('');
        setFieldErrors({});

        if (!showOTP) {
            const nextErrors = {};
            const cleanName = name.trim();
            const cleanEmail = email.trim();

            if (!cleanName) {
                nextErrors.name = 'Full name is required';
            } else if (cleanName.length < 2) {
                nextErrors.name = 'Name must be at least 2 characters';
            }

            if (!cleanEmail) {
                nextErrors.email = 'Email address is required';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                nextErrors.email = 'Enter a valid email address';
            }

            if (!password) {
                nextErrors.password = 'Password is required';
            } else if (password.length < 8) {
                nextErrors.password = 'Password must be at least 8 characters';
            } else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
                nextErrors.password = 'Use uppercase, lowercase, and a number';
            }

            if (Object.keys(nextErrors).length) {
                setFieldErrors(nextErrors);
                setLoading(false);
                return;
            }
        } else if (!/^\d{6}$/.test(otp)) {
            setFieldErrors({ otp: 'Enter the complete 6-digit OTP' });
            setLoading(false);
            return;
        }

        try {
            if (!showOTP) {

                // REGISTER USER
                const data = await register({
                    name,
                    email,
                    password
                });

                setShowOTP(true);
                setSuccess(data.message || 'OTP sent successfully. Check your email.');

            } else {

                // VERIFY OTP
                const data = await verifyOTP(email, otp);

                setSuccess(data.message || 'Account verified successfully');

                navigate('/dashboard');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative isolate before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]">
        <MotionConfig reducedMotion="user">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="mx-auto my-8 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-white shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-8"
            >
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="mb-8 text-center"
                >
                    <img src="/favicon-48.png" alt="" className="mx-auto mb-4 h-12 w-12 rounded-2xl object-contain" />
                    <h2 className="mb-2 text-3xl font-extrabold tracking-tight text-white">
                        Create an Account
                    </h2>
                    <p className="text-sm text-zinc-400">Join CodeClash today</p>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-center text-sm text-red-300"
                    >
                        {error}
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-center text-sm text-emerald-200"
                    >
                        {success}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">

                    {!showOTP ? (
                        <>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-zinc-300">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        setFieldErrors((current) => ({ ...current, name: undefined }));
                                    }}
                                    aria-invalid={Boolean(fieldErrors.name)}
                                    className={`w-full rounded-xl border bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:ring-2 ${fieldErrors.name ? 'border-red-400/60 focus:ring-red-400/20' : 'border-white/10 focus:border-white/30 focus:ring-white/10'}`}
                                    placeholder="Enter your name"
                                />
                                {fieldErrors.name && <p className="mt-1 text-sm text-red-300">{fieldErrors.name}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-zinc-300">
                                    Email Address
                                </label>
                                <input
                                    type="text"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setFieldErrors((current) => ({ ...current, email: undefined }));
                                    }}
                                    aria-invalid={Boolean(fieldErrors.email)}
                                    className={`w-full rounded-xl border bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:ring-2 ${fieldErrors.email ? 'border-red-400/60 focus:ring-red-400/20' : 'border-white/10 focus:border-white/30 focus:ring-white/10'}`}
                                    placeholder="Enter your email"
                                />
                                {fieldErrors.email && <p className="mt-1 text-sm text-red-300">{fieldErrors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-zinc-300">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setFieldErrors((current) => ({ ...current, password: undefined }));
                                    }}
                                    aria-invalid={Boolean(fieldErrors.password)}
                                    className={`w-full rounded-xl border bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:ring-2 ${fieldErrors.password ? 'border-red-400/60 focus:ring-red-400/20' : 'border-white/10 focus:border-white/30 focus:ring-white/10'}`}
                                    placeholder="Create a strong password"
                                />
                                <p className="mt-1 text-xs text-zinc-500">Minimum 8 characters with uppercase, lowercase, and a number.</p>
                                {fieldErrors.password && <p className="mt-1 text-sm text-red-300">{fieldErrors.password}</p>}
                            </div>
                        </>
                    ) : (
                        <div>
                            <p className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                                An OTP has been sent to {email}. Please verify your account.
                            </p>
                            <label className="mb-2 block text-sm font-semibold text-zinc-300">
                                Verification Code (OTP)
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="6-digit code"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                maxLength={6}
                                aria-invalid={Boolean(fieldErrors.otp)}
                                className={`w-full rounded-xl border bg-black/25 px-4 py-3 text-center text-lg font-bold tracking-widest text-white outline-none transition placeholder:text-zinc-600 focus:ring-2 ${fieldErrors.otp ? 'border-red-400/60 focus:ring-red-400/20' : 'border-white/10 focus:border-white/30 focus:ring-white/10'}`}
                            />
                            {fieldErrors.otp && <p className="mt-1 text-sm text-red-300">{fieldErrors.otp}</p>}
                        </div>
                    )}

                    <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.985 }}
                        className="mt-4 w-full rounded-xl bg-white py-3 font-bold text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.45)] transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading
                            ? 'Processing...'
                            : showOTP
                                ? 'Verify & Complete'
                                : 'Sign Up'
                        }
                    </motion.button>

                </form>

                {!showOTP && (
                    <p className="mt-6 text-center text-sm text-zinc-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-white transition hover:text-zinc-300">
                            Sign in
                        </Link>
                    </p>
                )}

            </motion.div>
        </MotionConfig>
        </div>
    );
};

export default Register;
