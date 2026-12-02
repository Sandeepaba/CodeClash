import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/axios';
import { motion, MotionConfig } from 'framer-motion';

const TicketVerification = () => {
    const { bookingId } = useParams();
    const [ticket, setTicket] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyTicket = async () => {
            try {
                const { data } = await api.get(`/bookings/ticket/${bookingId}`);
                setTicket(data.ticket);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to verify this ticket'
                );
            } finally {
                setLoading(false);
            }
        };

        verifyTicket();
    }, [bookingId]);

    if (loading) {
        return (
            <MotionConfig reducedMotion="user">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative isolate mx-auto my-8 w-full rounded-3xl border border-white/10 bg-white/[0.05] py-20 text-center font-semibold text-zinc-300 backdrop-blur-xl before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
                >
                    Verifying ticket...
                </motion.div>
            </MotionConfig>
        );
    }

    if (error) {
        return (
            <MotionConfig reducedMotion="user">
                <div className="relative isolate before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mx-auto my-8 w-full max-w-md rounded-3xl border border-red-400/20 bg-white/[0.05] p-8 text-center text-white shadow-xl backdrop-blur-2xl"
                    >
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-5xl text-red-300">×</div>
                        <h1 className="text-2xl font-bold text-white">Ticket not valid</h1>
                        <p className="mt-2 text-zinc-400">{error}</p>
                        <Link to="/" className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 font-bold text-black transition hover:bg-zinc-200">
                            Browse Events
                        </Link>
                    </motion.div>
                </div>
            </MotionConfig>
        );
    }

    return (
        <MotionConfig reducedMotion="user">
            <div className="relative isolate before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="mx-auto my-8 w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.05] p-7 text-white shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
                >
                    <div className="text-center">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.12, duration: 0.35 }}
                            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10 text-3xl text-emerald-300"
                        >
                            ✓
                        </motion.div>
                        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-emerald-300">
                            Verified Ticket
                        </p>
                        <h1 className="mt-2 text-3xl font-extrabold text-white">{ticket.userName}</h1>
                        <p className="mt-2 text-zinc-400">{ticket.eventTitle}</p>
                    </div>

                    <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm text-zinc-300">
                        <p><strong className="text-white">Status:</strong> {ticket.status}</p>
                        <p><strong className="text-white">Booking ID:</strong> {ticket.bookingId}</p>
                        <p><strong className="text-white">Date:</strong> {ticket.eventDate ? new Date(ticket.eventDate).toLocaleDateString() : 'Unavailable'}</p>
                        <p><strong className="text-white">Location:</strong> {ticket.eventLocation}</p>
                        <p><strong className="text-white">Amount:</strong> {ticket.amount === 0 ? 'Free' : `₹${ticket.amount}`}</p>
                    </div>

                    <Link to="/" className="mt-6 block rounded-xl bg-white py-3 text-center font-bold text-black transition hover:bg-zinc-200">
                        Browse More Events
                    </Link>
                </motion.div>
            </div>
        </MotionConfig>
    );
};

export default TicketVerification;
