
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/axios';
import { AuthContext } from '../context/authContext.jsx';
import { motion, MotionConfig } from 'framer-motion';

import {
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaChair,
    FaMoneyBillWave,
    FaArrowLeft,
    FaTicketAlt,
    FaUsers,
    FaShieldAlt,
    FaCheckCircle,
    FaClock,
    FaArrowRight,
    FaLock,
    FaStar
} from 'react-icons/fa';

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);

    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Fetch event details
    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                setError('');

                const { data } = await api.get(`/event/${id}`);
                setEvent(data.event || data);

            } catch (err) {
                console.error('Event fetch error:', err);
                setError(
                    err.response?.data?.message ||
                    'Failed to load event details.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    // Format date
    const formatDate = (dateValue) => {
        if (!dateValue) return 'Date unavailable';

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return 'Date unavailable';
        }

        return date.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Format price
    const formatPrice = (price) => {
        return Number(price) === 0
            ? 'FREE'
            : `₹${Number(price).toLocaleString('en-IN')}`;
    };

    // Booking handler
    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        setBookingLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            if (!showOTP) {
                await api.post('/bookings/send-otp');

                setShowOTP(true);
                setSuccessMsg(
                    'OTP sent to your registered email. Please verify to continue.'
                );
            } else {
                if (!/^\d{6}$/.test(otp)) {
                    setError('Please enter a valid 6-digit OTP.');
                    return;
                }

                await api.post('/bookings', {
                    eventId: event._id,
                    otp
                });

                setSuccessMsg(
                    'Booking requested successfully! Awaiting admin confirmation.'
                );

                setShowOTP(false);
                setOtp('');

                // Update local seats
                setEvent(prev => ({
                    ...prev,
                    availableSeats: Math.max(0, prev.availableSeats - 1)
                }));
            }

        } catch (err) {
            setError(
                err.response?.data?.message || 'Booking failed. Please try again.'
            );
        } finally {
            setBookingLoading(false);
        }
    };

    // Loading UI
    if (loading) {
        return (
            <MotionConfig reducedMotion="user">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative isolate min-h-screen bg-[#09090b] p-6 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
                >
                    <div className="mx-auto max-w-7xl animate-pulse">
                        <div className="h-[400px] rounded-3xl border border-white/10 bg-white/[0.05]" />
                        <div className="mt-8 grid gap-8 md:grid-cols-3">
                            <div className="h-64 rounded-3xl border border-white/10 bg-white/[0.05] md:col-span-2" />
                            <div className="h-80 rounded-3xl border border-white/10 bg-white/[0.05]" />
                        </div>
                    </div>
                </motion.div>
            </MotionConfig>
        );
    }

    // Error UI
    if (error && !event) {
        return (
            <MotionConfig reducedMotion="user">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative isolate flex min-h-screen items-center justify-center bg-[#09090b] px-5 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
            >
                <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.05] p-10 text-center text-white shadow-xl backdrop-blur-2xl">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-2xl text-red-300">
                        <FaTicketAlt />
                    </div>

                    <h2 className="mt-5 text-2xl font-black">
                        Event not found
                    </h2>

                    <p className="mt-3 text-zinc-400">{error}</p>

                    <Link
                        to="/"
                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-black transition hover:bg-zinc-200"
                    >
                        <FaArrowLeft />
                        Back to Events
                    </Link>
                </div>
            </motion.div>
            </MotionConfig>
        );
    }

    const isSoldOut = Number(event.availableSeats) <= 0;

    const seatPercentage = event.totalSeats > 0
        ? Math.min(100, Math.max(0,
            (event.availableSeats / event.totalSeats) * 100
        ))
        : 0;

    return (
        <MotionConfig reducedMotion="user">
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative isolate min-h-screen bg-[#09090b] pb-16 text-zinc-100 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
        >

            {/* HERO SECTION */}
            <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative h-[420px] overflow-hidden bg-[#09090b] md:h-[540px]"
            >

                <motion.img
                    src={event.imageUrl || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30'}
                    alt={event.title}
                    initial={{ scale: 1.04 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="absolute inset-0 h-full w-full object-cover opacity-45"
                />

                <div className="absolute inset-0 bg-linear-to-t from-[#09090b] via-black/45 to-black/35" />

                <div className="absolute inset-0 bg-linear-to-r from-black/60 to-transparent" />

                <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-5 py-8 md:px-8">

                    <Link
                        to="/"
                        className="inline-flex w-fit items-center gap-3 rounded-xl border border-white/15 bg-black/30 px-5 py-3 text-white backdrop-blur-xl transition hover:bg-white/10"
                    >
                        <FaArrowLeft />
                        <span className="font-semibold text-sm">
                            Back to Events
                        </span>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12, duration: 0.45 }}
                        className="max-w-4xl pb-5 text-white"
                    >

                        <div className="flex flex-wrap gap-3 mb-5">

                            <span className="rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xl">
                                {event.category}
                            </span>

                            {Number(event.ticketprice) === 0 && (
                                <span className="rounded-full border border-white/20 bg-white px-4 py-2 text-xs font-bold text-black">
                                    FREE ENTRY
                                </span>
                            )}

                        </div>

                        <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                            {event.title}
                        </h1>

                        <div className="mt-7 flex flex-wrap gap-6 text-zinc-200">

                            <div className="flex items-center gap-3">
                                <FaCalendarAlt className="text-zinc-300" />
                                <span className="text-sm md:text-base">
                                    {formatDate(event.data)}
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <FaMapMarkerAlt className="text-zinc-300" />
                                <span className="text-sm md:text-base">
                                    {event.location}
                                </span>
                            </div>

                        </div>
                    </motion.div>
                </div>
            </motion.section>

            {/* MAIN CONTENT */}
            <main className="mx-auto max-w-7xl px-5 pt-12 md:px-8">

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

                    {/* LEFT CONTENT */}
                    <motion.div
                        initial="hidden"
                        animate="show"
                        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
                        className="space-y-8 lg:col-span-2"
                    >

                        {/* ABOUT EVENT */}
                        <motion.section
                            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                            className="rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-xl backdrop-blur-2xl md:p-10"
                        >

                            <div className="mb-7 flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.08] text-xl text-white">
                                    <FaStar />
                                </div>

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                                        About Experience
                                    </p>
                                    <h2 className="text-2xl font-black text-white">
                                        About This Event
                                    </h2>
                                </div>
                            </div>

                            <p className="text-base leading-8 text-zinc-300 md:text-lg">
                                {event.description || 'No description available.'}
                            </p>

                        </motion.section>

                        {/* EVENT HIGHLIGHTS */}
                        <motion.section
                            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                            className="rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-xl backdrop-blur-2xl md:p-10"
                        >

                            <h2 className="mb-8 text-2xl font-black text-white">
                                Event Information
                            </h2>

                            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">

                                <InfoCard
                                    icon={<FaCalendarAlt />}
                                    title="Event Date"
                                    value={formatDate(event.data)}
                                    color="purple"
                                />

                                <InfoCard
                                    icon={<FaMapMarkerAlt />}
                                    title="Event Location"
                                    value={event.location}
                                    color="blue"
                                />

                                <InfoCard
                                    icon={<FaUsers />}
                                    title="Total Capacity"
                                    value={`${event.totalSeats} Seats`}
                                    color="orange"
                                />

                                <InfoCard
                                    icon={<FaChair />}
                                    title="Available Seats"
                                    value={`${event.availableSeats} Seats`}
                                    color="green"
                                />

                            </div>

                        </motion.section>

                        {/* AVAILABILITY */}
                        <motion.section
                            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                            className="rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-xl backdrop-blur-2xl md:p-10"
                        >

                            <div className="mb-5 flex items-center justify-between">
                                <h2 className="text-xl font-black text-white">
                                    Seat Availability
                                </h2>

                                <span className="text-sm font-bold text-zinc-200">
                                    {Math.round(seatPercentage)}% Available
                                </span>
                            </div>

                            <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-white transition-all"
                                    style={{ width: `${seatPercentage}%` }}
                                />
                            </div>

                            <div className="mt-4 flex justify-between text-sm text-zinc-400">
                                <span>{event.availableSeats} seats left</span>
                                <span>{event.totalSeats} total seats</span>
                            </div>

                        </motion.section>

                    </motion.div>

                    {/* RIGHT BOOKING CARD */}
                    <motion.aside
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.12, duration: 0.45 }}
                        className="lg:sticky lg:top-8 lg:self-start"
                    >

                        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_24px_70px_-35px_rgba(0,0,0,0.9)] backdrop-blur-2xl">

                            {/* CARD HEADER */}
                            <div className="relative overflow-hidden border-b border-white/10 bg-white/[0.05] p-7 text-white">

                                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/[0.08] blur-3xl" />

                                <div className="relative">
                                    <p className="text-sm font-medium text-zinc-400">
                                        Ticket Price
                                    </p>

                                    <h2 className="mt-2 text-4xl font-black">
                                        {formatPrice(event.ticketprice)}
                                    </h2>

                                    <p className="mt-2 text-xs text-zinc-500">
                                        {Number(event.ticketprice) === 0
                                            ? 'No payment required'
                                            : 'Per ticket'}
                                    </p>
                                </div>

                            </div>

                            {/* CARD BODY */}
                            <div className="p-7">

                                <h3 className="mb-6 text-lg font-black text-white">
                                    Booking Summary
                                </h3>

                                <div className="space-y-5">

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-zinc-400">
                                            <FaTicketAlt />
                                            <span className="text-sm">Category</span>
                                        </div>
                                        <span className="text-sm font-bold text-white">
                                            {event.category}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-zinc-400">
                                            <FaChair />
                                            <span className="text-sm">Available</span>
                                        </div>
                                        <span className="text-sm font-bold text-white">
                                            {event.availableSeats}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-zinc-400">
                                            <FaClock />
                                            <span className="text-sm">Event Date</span>
                                        </div>
                                        <span className="text-sm font-bold text-white">
                                            {new Date(event.data).toLocaleDateString('en-IN')}
                                        </span>
                                    </div>

                                </div>

                                <div className="my-7 border-t border-white/10" />

                                {/* OTP INPUT */}
                                {showOTP && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-5"
                                    >

                                        <label className="mb-3 block text-sm font-bold text-zinc-200">
                                            Email Verification OTP
                                        </label>

                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            placeholder="Enter 6-digit OTP"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => {
                                                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                                                setError('');
                                            }}
                                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-center text-2xl font-black tracking-[0.5em] text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-4 focus:ring-white/10"
                                        />

                                        <p className="mt-2 text-xs text-zinc-500">
                                            Please check your registered email.
                                        </p>

                                    </motion.div>
                                )}

                                {/* ERROR MESSAGE */}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                {/* SUCCESS MESSAGE */}
                                {successMsg && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-5 flex gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-200"
                                    >
                                        <FaCheckCircle className="mt-0.5 shrink-0" />
                                        {successMsg}
                                    </motion.div>
                                )}

                                {/* BOOKING BUTTON */}
                                <motion.button
                                    onClick={handleBooking}
                                    disabled={
                                        isSoldOut ||
                                        bookingLoading ||
                                        (showOTP && otp.length !== 6) ||
                                        (!showOTP && !!successMsg)
                                    }
                                    whileHover={{ scale: isSoldOut || bookingLoading ? 1 : 1.015 }}
                                    whileTap={{ scale: isSoldOut || bookingLoading ? 1 : 0.985 }}
                                    className={`flex w-full items-center justify-center gap-3 rounded-xl py-4 font-bold transition-all ${
                                        isSoldOut ||
                                        bookingLoading ||
                                        (showOTP && otp.length !== 6) ||
                                        (!showOTP && !!successMsg)
                                            ? 'cursor-not-allowed border border-white/10 bg-white/[0.06] text-zinc-500'
                                            : 'bg-white text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.4)] hover:bg-zinc-200'
                                    }`}
                                >
                                    {bookingLoading ? (
                                        'Processing...'
                                    ) : isSoldOut ? (
                                        'Sold Out'
                                    ) : showOTP ? (
                                        <>
                                            Verify OTP & Book
                                            <FaArrowRight />
                                        </>
                                    ) : successMsg ? (
                                        'Request Sent'
                                    ) : (
                                        <>
                                            Confirm Registration
                                            <FaArrowRight />
                                        </>
                                    )}
                                </motion.button>

                                {/* SECURITY */}
                                <div className="mt-5 flex items-center justify-center gap-2 text-zinc-500">
                                    <FaShieldAlt />
                                    <span className="text-xs">
                                        Secure OTP verification
                                    </span>
                                </div>

                            </div>

                        </div>

                        {/* TRUST CARD */}
                        <div className="mt-5 flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-xl text-white">
                                <FaLock />
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-white">
                                    Safe & Secure Booking
                                </h4>
                                <p className="mt-1 text-xs leading-5 text-zinc-400">
                                    Your booking is protected with email OTP verification.
                                </p>
                            </div>
                        </div>

                    </motion.aside>

                </div>

            </main>

        </motion.div>
        </MotionConfig>
    );
};


// Reusable information card
const InfoCard = ({ icon, title, value, color }) => {

    const colors = {
        purple: 'border-white/10 bg-white/[0.08] text-white',
        blue: 'border-white/10 bg-white/[0.08] text-white',
        orange: 'border-white/10 bg-white/[0.08] text-white',
        green: 'border-white/10 bg-white/[0.08] text-white'
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35 }}
            className="flex items-center gap-4"
        >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-xl ${colors[color]}`}>
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    {title}
                </p>

                <p className="mt-1 text-sm font-bold text-zinc-100 wrap-break-word md:text-base">
                    {value}
                </p>
            </div>
        </motion.div>
    );
};

export default EventDetail;
