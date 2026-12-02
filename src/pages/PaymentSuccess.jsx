import React from 'react';
import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import { motion, MotionConfig } from 'framer-motion';

const PaymentSuccess = () => {
    return (
        <MotionConfig reducedMotion="user">
            <div className="relative isolate flex min-h-[70vh] flex-col items-center justify-center p-4 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]">
                <motion.div
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.05] p-8 text-center text-white shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-10"
                >
                    <motion.div
                        initial={{ scale: 0.75, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.12, duration: 0.35 }}
                    >
                        <FaCheckCircle className="mx-auto mb-6 text-7xl text-emerald-300 drop-shadow-sm" />
                    </motion.div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Payment complete</p>
                    <h1 className="mb-4 text-3xl font-black tracking-tight sm:text-4xl">Booking Confirmed!</h1>
                    <p className="mb-8 text-base leading-7 text-zinc-400">Your ticket has been booked successfully. A confirmation email has been sent to your registered email address.</p>
                    <div className="space-y-3">
                        <Link to="/dashboard" className="block w-full rounded-xl bg-white px-6 py-4 font-bold text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.4)] transition hover:bg-zinc-200">
                            View My Tickets
                        </Link>
                        <Link to="/" className="block w-full rounded-xl border border-white/10 bg-white/[0.04] px-6 py-4 font-bold text-zinc-300 transition hover:bg-white/[0.09] hover:text-white">
                            Discover More Events
                        </Link>
                    </div>
                </motion.div>
            </div>
        </MotionConfig>
    );
};

export default PaymentSuccess;