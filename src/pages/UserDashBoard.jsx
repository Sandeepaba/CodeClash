
import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/authContext.jsx';
import api from '../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import { FaTicketAlt, FaTimesCircle } from 'react-icons/fa';
import { QRCodeSVG } from 'qrcode.react';
import { motion, MotionConfig } from 'framer-motion';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const previousStatuses = useRef({});

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        fetchBookings();

        const refreshInterval = window.setInterval(fetchBookings, 5000);
        return () => window.clearInterval(refreshInterval);
    }, [user, navigate]);

    // Fetch logged-in user's bookings
    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/bookings/my');

            const nextBookings = Array.isArray(data.bookings) ? data.bookings : [];

            nextBookings.forEach((booking) => {
                const previousStatus = previousStatuses.current[booking._id];

                if (previousStatus === 'pending' && booking.status === 'confirmed') {
                    setSelectedTicket(booking);
                }

                previousStatuses.current[booking._id] = booking.status;
            });

            setBookings(nextBookings);

        } catch (error) {
            console.error(
                'Error fetching bookings:',
                error.response?.data || error
            );
        } finally {
            setLoading(false);
        }
    };

    // Cancel booking
    const cancelBooking = async (id) => {
        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this booking?'
        );

        if (!confirmCancel) return;

        try {
            setCancellingId(id);

            await api.delete(`/bookings/${id}`);

            alert('Booking cancelled successfully!');

            await fetchBookings();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                'Error cancelling booking'
            );
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return (
            <MotionConfig reducedMotion="user">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative isolate mx-auto my-8 w-full rounded-3xl border border-white/10 bg-white/[0.05] py-20 text-center text-xl font-semibold text-zinc-300 backdrop-blur-xl before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
                >
                    Loading dashboard...
                </motion.div>
            </MotionConfig>
        );
    }

    return (
        <MotionConfig reducedMotion="user">
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative isolate mx-auto my-8 w-full max-w-6xl rounded-3xl bg-[#09090b] px-4 py-6 text-zinc-100 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b] sm:px-6 sm:py-8"
        >

            {/* User Profile */}
            <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.4 }}
                className="mb-8 flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.05] p-6 text-center shadow-[0_20px_60px_-40px_rgba(255,255,255,0.2)] backdrop-blur-2xl sm:flex-row sm:items-start sm:gap-6 sm:p-8 sm:text-left"
            >

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-3xl font-bold uppercase tracking-widest text-white">
                    {user?.name?.charAt(0) || 'U'}
                </div>

                <div className="flex flex-col items-center sm:items-start">
                    <h1 className="mb-2 text-2xl font-extrabold text-white sm:text-3xl">
                        Welcome, {user?.name || 'User'}!
                    </h1>

                    <p className="flex items-center justify-center gap-2 text-zinc-300 sm:justify-start">
                        <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                        User Dashboard
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                        {user?.email}
                    </p>
                </div>
            </motion.section>

            {/* Booking Heading */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.4 }}
                className="mb-6 flex items-center justify-between gap-3"
            >
                <h2 className="flex items-center gap-2 text-xl font-bold text-white sm:gap-3 sm:text-2xl">
                    <FaTicketAlt className="text-zinc-300" />
                    My Booking Requests
                </h2>

                <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-sm font-semibold text-zinc-300">
                    {bookings.length} Bookings
                </span>
            </motion.div>

            {/* Empty State */}
            {bookings.length === 0 ? (

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center shadow-xl backdrop-blur-2xl sm:p-12"
                >

                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/[0.06]">
                        <FaTicketAlt className="text-3xl text-zinc-400" />
                    </div>

                    <p className="mb-6 mt-4 text-xl font-medium text-zinc-300">
                        You haven't booked any events yet.
                    </p>

                    <Link
                        to="/"
                        className="inline-flex items-center justify-center rounded-xl bg-white px-8 py-3 font-bold text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.4)] transition hover:bg-zinc-200"
                    >
                        Browse Events
                    </Link>
                </motion.div>

            ) : (

                /* Booking Cards */
                <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.08 } } }}
                    className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                >

                    {bookings.map((booking) => {

                        const event = booking.eventId;

                        return (
                            <motion.article
                                key={booking._id}
                                variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } }}
                                whileHover={{ y: -4 }}
                                className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_18px_50px_-35px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors hover:border-white/20 hover:bg-white/[0.06]"
                            >

                                <div className="grow border-b border-white/10 p-6">

                                    {event ? (
                                        <>

                                            {/* Event Title & Status */}
                                            <div className="flex justify-between items-start mb-4 gap-3">

                                                <h3 className="text-lg font-bold leading-tight text-white">
                                                    {event.title}
                                                </h3>

                                                <div className="flex flex-col gap-1 items-end shrink-0">

                                                    <span
                                                        className={`rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-wider ${
                                                            booking.status === 'confirmed'
                                                                ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
                                                                : booking.status === 'cancelled'
                                                                ? 'border-red-400/20 bg-red-500/10 text-red-200'
                                                                : 'border-amber-400/20 bg-amber-500/10 text-amber-200'
                                                        }`}
                                                    >
                                                        {booking.status}
                                                    </span>

                                                    {booking.status !== 'cancelled' && (
                                                        <span
                                                            className={`rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-wider ${
                                                                booking.paymentStatus === 'paid'
                                                                    ? 'border-sky-400/20 bg-sky-500/10 text-sky-200'
                                                                    : 'border-white/10 bg-white/[0.06] text-zinc-300'
                                                            }`}
                                                        >
                                                            {booking.paymentStatus?.replace('_', ' ') || 'Unknown'}
                                                        </span>
                                                    )}

                                                </div>
                                            </div>

                                            {/* Event Details */}
                                            <div className="mb-4 space-y-2 text-sm text-zinc-400">

                                                <p>
                                                    <strong className="text-zinc-200">
                                                        Date:
                                                    </strong>{' '}
                                                    {event.data
                                                        ? new Date(event.data).toLocaleDateString()
                                                        : 'Date unavailable'}
                                                </p>

                                                <p>
                                                    <strong className="text-zinc-200">
                                                        Location:
                                                    </strong>{' '}
                                                    {event.location || 'Not available'}
                                                </p>

                                                <p>
                                                    <strong className="text-zinc-200">
                                                        Amount:
                                                    </strong>{' '}
                                                    {booking.amount === 0
                                                        ? 'Free'
                                                        : `₹${booking.amount}`}
                                                </p>

                                                <p>
                                                    <strong className="text-zinc-200">
                                                        Requested:
                                                    </strong>{' '}
                                                    {booking.createdAt
                                                        ? new Date(booking.createdAt).toLocaleDateString()
                                                        : 'Not available'}
                                                </p>

                                            </div>

                                        </>
                                    ) : (

                                        <p className="italic text-red-300">
                                            Event details unavailable (might have been deleted)
                                        </p>

                                    )}

                                </div>

                                {/* Card Footer */}
                                <div className="flex shrink-0 items-center justify-between gap-3 bg-black/20 p-4">

                                    {event ? (
                                        <>

                                            <Link
                                                to={`/event/${event._id}`}
                                                className="text-sm font-semibold text-white transition hover:text-zinc-300"
                                            >
                                                View Event
                                            </Link>

                                            {booking.status !== 'cancelled' ? (
                                                <div className="flex items-center gap-3">
                                                    {booking.status === 'confirmed' && (
                                                        <button
                                                            onClick={() => setSelectedTicket(booking)}
                                                            className="text-sm font-semibold text-emerald-300 transition hover:text-emerald-200"
                                                        >
                                                            View Ticket
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => cancelBooking(booking._id)}
                                                        disabled={cancellingId === booking._id}
                                                        className="flex items-center gap-1 text-sm font-semibold text-red-300 transition hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <FaTimesCircle />
                                                        {cancellingId === booking._id
                                                            ? 'Cancelling...'
                                                            : 'Cancel'}
                                                    </button>
                                                </div>

                                            ) : (

                                                <span className="text-sm font-semibold text-red-300">
                                                    Cancelled
                                                </span>

                                            )}

                                        </>
                                    ) : (

                                        <div className="w-full text-center text-sm italic text-zinc-500">
                                            Event details unavailable
                                        </div>

                                    )}

                                </div>

                            </motion.article>
                        );
                    })}

                </motion.div>
            )}

            {selectedTicket && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
                    onClick={() => setSelectedTicket(null)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Confirmed event ticket"
                        className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950 p-6 text-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                                    Confirmed Ticket
                                </p>
                                <h3 className="mt-1 text-2xl font-extrabold text-white">
                                    {selectedTicket.eventId?.title || 'Event Ticket'}
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="text-2xl leading-none text-zinc-400 transition hover:text-white"
                                aria-label="Close ticket"
                            >
                                ×
                            </button>
                        </div>

                        <div className="my-6 flex w-full justify-center">
                            <div className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white p-4">
                                <QRCodeSVG
                                    value={`${window.location.origin}/ticket/${selectedTicket._id}`}
                                    size={180}
                                    level="M"
                                    includeMargin
                                    className="block"
                                />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-sm text-zinc-300">
                            <p><strong className="text-white">Name:</strong> {selectedTicket.userId?.name || user?.name}</p>
                            <p className="mt-2"><strong className="text-white">Booking ID:</strong> {selectedTicket._id}</p>
                            <p className="mt-2"><strong className="text-white">Date:</strong> {selectedTicket.eventId?.data ? new Date(selectedTicket.eventId.data).toLocaleDateString() : 'Unavailable'}</p>
                            <p className="mt-2"><strong className="text-white">Location:</strong> {selectedTicket.eventId?.location || 'Unavailable'}</p>
                        </div>
                    </motion.div>
                </motion.div>
            )}

        </motion.div>
        </MotionConfig>
    );
};

export default UserDashboard;
