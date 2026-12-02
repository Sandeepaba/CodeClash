import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { motion, MotionConfig } from 'framer-motion';
import {
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaSearch,
    FaTicketAlt,
    FaArrowRight,
    FaExternalLinkAlt,
    FaRegClock,
    FaFire,
    FaUsers,
    FaStar
} from 'react-icons/fa';

const fadeUpVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } }
};

const pageVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: 0.45, when: 'beforeChildren' } }
};

const Home = () => {
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            fetchEvents(controller.signal);
        }, 400);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [search]);

    const fetchEvents = async (signal) => {
        try {
            setLoading(true);
            setError('');

            const { data } = await api.get('/event', {
                params: { search: search.trim() },
                signal
            });

            setEvents(Array.isArray(data) ? data : []);
        } catch (err) {
            if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
                return;
            }
            console.error('Fetch events error:', err);
            setError('Unable to load events. Please try again.');
            setEvents([]);
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return 'Date unavailable';

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return 'Date unavailable';
        }

        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatPrice = (price) => {
        return Number(price) === 0
            ? 'FREE'
            : `₹${Number(price).toLocaleString('en-IN')}`;
    };

    const getSeatPercentage = (available, total) => {
        if (!total || total <= 0) return 0;

        return Math.min(
            100,
            Math.max(0, (available / total) * 100)
        );
    };

    return (
        <MotionConfig reducedMotion="user">
        <motion.div
            variants={pageVariants}
            initial="hidden"
            animate="show"
            className="relative isolate min-h-screen bg-[#09090b] text-zinc-100 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b]"
        >

            {/* HERO SECTION */}
            <motion.section variants={fadeUpVariants} className="relative overflow-hidden bg-[#09090b] text-white">

                <div className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2000')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                />

                <div className="absolute inset-0 bg-linear-to-r from-black via-black/85 to-black/45" />

                <div className="absolute -top-32 -right-20 h-96 w-96 rounded-full bg-white/[0.08] blur-[120px]" />
                <div className="absolute bottom-0 left-20 h-72 w-72 rounded-full bg-zinc-400/[0.07] blur-[100px]" />

                <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">

                    <motion.div variants={fadeUpVariants} className="max-w-3xl">

                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 backdrop-blur-xl">
                            <FaFire className="text-zinc-200" />
                            <span className="text-sm font-medium text-zinc-200">
                                Discover experiences that matter
                            </span>
                        </div>

                        <motion.h1 variants={fadeUpVariants} className="text-4xl font-black leading-tight tracking-tight sm:text-6xl md:text-7xl">
                            Make Every
                            <span className="block bg-linear-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
                                Moment Count.
                            </span>
                        </motion.h1>

                        <motion.p variants={fadeUpVariants} className="mt-6 max-w-xl text-base leading-8 text-zinc-300 md:text-lg">
                            Discover amazing events, connect with people,
                            and create unforgettable memories. Your next
                            experience starts here.
                        </motion.p>

                        {/* SEARCH */}
                        <motion.div variants={fadeUpVariants} className="mt-10 max-w-2xl">

                            <div className="flex items-center rounded-2xl border border-white/15 bg-white/[0.07] p-2 shadow-2xl shadow-black/30 backdrop-blur-2xl">

                                <FaSearch className="ml-4 shrink-0 text-lg text-zinc-400" />

                                <input
                                    type="text"
                                    placeholder="Search events by title..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="min-w-0 flex-1 bg-transparent px-4 py-4 text-white outline-none placeholder:text-zinc-500"
                                />

                                {search && (
                                    <button
                                        onClick={() => setSearch('')}
                                        className="px-4 py-3 text-sm text-zinc-400 transition hover:text-white"
                                    >
                                        Clear
                                    </button>
                                )}

                                <Link
                                    to="/event"
                                    className="hidden items-center justify-center rounded-xl bg-white px-6 py-4 font-semibold text-black transition hover:bg-zinc-200 sm:flex"
                                >
                                    Explore
                                </Link>

                            </div>

                            <p className="ml-2 mt-4 text-xs text-zinc-500">
                                Search technology, music, business, art and more.
                            </p>

                        </motion.div>

                    </motion.div>
                </div>
            </motion.section>

            {/* MAIN CONTENT */}
            <main id="upcoming-events" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">

                {/* SECTION HEADER */}
                <motion.div variants={fadeUpVariants} className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                    <div>
                        <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-300">
                            <FaStar />
                            Discover & Explore
                        </div>

                        <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                            Upcoming Event
                        </h2>

                        <p className="mt-3 text-zinc-400">
                            Find your next unforgettable experience.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 shadow-sm backdrop-blur-xl">
                        <FaTicketAlt className="text-zinc-300" />
                        <span className="font-bold text-white">
                            {events.length}
                        </span>
                        <span className="text-sm text-zinc-400">
                            Event found
                        </span>
                    </div>

                </motion.div>

                {/* LOADING */}
                {loading ? (

                    <motion.div variants={fadeUpVariants} className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div
                                key={item}
                                className="animate-pulse overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
                            >
                                <div className="h-56 bg-white/[0.08]" />
                                <div className="p-6 space-y-4">
                                    <div className="h-4 w-1/3 rounded bg-white/[0.08]" />
                                    <div className="h-6 w-3/4 rounded bg-white/[0.08]" />
                                    <div className="h-4 w-full rounded bg-white/[0.08]" />
                                    <div className="h-10 rounded-xl bg-white/[0.08]" />
                                </div>
                            </div>
                        ))}

                    </motion.div>

                ) : error ? (

                    <motion.div variants={fadeUpVariants} className="rounded-3xl border border-red-400/20 bg-white/[0.04] p-12 text-center backdrop-blur-xl">
                        <p className="text-red-500 font-semibold mb-4">
                            {error}
                        </p>
                        <button
                            onClick={fetchEvents}
                            className="rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-zinc-200"
                        >
                            Try Again
                        </button>
                    </motion.div>

                ) : events.length === 0 ? (

                    <motion.div variants={fadeUpVariants} className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center backdrop-blur-xl sm:p-16">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07]">
                            <FaSearch className="text-2xl text-zinc-200" />
                        </div>

                        <h3 className="text-2xl font-bold text-white">
                            No events found
                        </h3>

                        <p className="mt-2 text-zinc-400">
                            Try searching with a different event name.
                        </p>

                        <button
                            onClick={() => setSearch('')}
                            className="mt-6 rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-zinc-200"
                        >
                            Show All Event
                        </button>
                    </motion.div>

                ) : (

                    /* EVENT CARDS */
                    <motion.div variants={fadeUpVariants} className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

                        {events.map((event) => {

                            const seatPercentage = getSeatPercentage(
                                event.availableSeats,
                                event.totalSeats
                            );

                            const soldOut = Number(event.availableSeats) <= 0;

                            return (

                                <motion.article
                                    key={event._id}
                                    variants={cardVariants}
                                    whileHover={{ y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_16px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.07]"
                                >

                                    {/* IMAGE */}
                                    <div className="relative h-56 overflow-hidden bg-zinc-900">

                                        {event.imageUrl ? (
                                            <img
                                                src={event.imageUrl}
                                                alt={event.title}
                                                loading="lazy"
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-500">
                                                <FaTicketAlt className="text-4xl" />
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />

                                        {/* CATEGORY */}
                                        <div className="absolute top-4 left-4">
                                            <span className="rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-bold text-white shadow-md backdrop-blur-xl">
                                                {event.category || 'Event'}
                                            </span>
                                        </div>

                                        {/* PRICE */}
                                        <div className="absolute top-4 right-4">
                                            <span className={`rounded-full border border-white/15 px-4 py-2 text-sm font-extrabold shadow-md backdrop-blur-xl ${
                                                Number(event.ticketprice) === 0
                                                    ? 'bg-white text-black'
                                                    : 'bg-black/55 text-white'
                                            }`}>
                                                {formatPrice(event.ticketprice)}
                                            </span>
                                        </div>

                                        {/* TITLE ON IMAGE */}
                                        <div className="absolute bottom-4 left-5 right-5">
                                            <p className="mb-1 text-xs font-medium text-white/70">
                                                Featured Experience
                                            </p>
                                            <h3 className="line-clamp-1 text-xl font-bold text-white">
                                                {event.title}
                                            </h3>
                                        </div>

                                    </div>

                                    {/* CARD BODY */}
                                    <div className="p-6">

                                        <p className="line-clamp-2 min-h-12 text-sm leading-6 text-zinc-400">
                                            {event.description}
                                        </p>

                                        {/* EVENT DETAILS */}
                                        <div className="mt-5 space-y-3">

                                            <div className="flex items-center gap-3 text-sm text-zinc-300">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                                                    <FaCalendarAlt className="text-zinc-200" />
                                                </div>
                                                <span className="font-medium">
                                                    {formatDate(event.data)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 text-sm text-zinc-300">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                                                    <FaMapMarkerAlt className="text-zinc-200" />
                                                </div>
                                                <span className="font-medium line-clamp-1">
                                                    {event.location}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 text-sm text-zinc-300">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                                                    <FaUsers className="text-zinc-200" />
                                                </div>
                                                <span className="font-medium">
                                                    {event.availableSeats} / {event.totalSeats} seats available
                                                </span>
                                            </div>

                                        </div>

                                        {/* SEAT PROGRESS */}
                                        <div className="mt-6">

                                            <div className="flex justify-between text-xs font-semibold mb-2">
                                                <span className="text-zinc-400">
                                                    Seat availability
                                                </span>

                                                <span className={soldOut ? 'text-red-400' : 'text-zinc-200'}>
                                                    {soldOut ? 'Sold Out' : `${Math.round(seatPercentage)}% available`}
                                                </span>
                                            </div>

                                            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                                                <div
                                                    className={`h-full rounded-full transition-all ${
                                                        soldOut ? 'bg-red-400' : 'bg-white'
                                                    }`}
                                                    style={{ width: `${seatPercentage}%` }}
                                                />
                                            </div>

                                        </div>

                                        {/* BUTTON */}
                                        <Link
                                            to={`/event/${event._id}`}
                                            className={`mt-6 flex w-full items-center justify-center gap-3 rounded-xl py-4 font-bold transition-all ${
                                                soldOut
                                                    ? 'border border-white/10 bg-white/[0.06] text-zinc-400'
                                                    : 'bg-white text-black hover:bg-zinc-200'
                                            }`}
                                        >
                                            {soldOut ? 'View Event' : 'Explore Event'}
                                            <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                                        </Link>

                                    </div>

                                </motion.article>

                            );
                        })}

                    </motion.div>
                )}

                {/* BOTTOM CTA */}
                <motion.section variants={fadeUpVariants} className="relative mt-20 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] p-8 text-white shadow-[0_24px_70px_-45px_rgba(255,255,255,0.2)] backdrop-blur-2xl md:p-14">

                    <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/[0.08] blur-2xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">

                        <div>
                            <span className="text-sm font-bold uppercase tracking-widest text-zinc-400">
                                Your next adventure
                            </span>

                            <h2 className="mt-3 text-3xl font-black md:text-4xl">
                                Ready to make memories?
                            </h2>

                            <p className="mt-3 max-w-xl text-zinc-400">
                                Find an event, book your spot, and be part of something amazing.
                            </p>
                        </div>

                        <Link
                            to="/event"
                            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-black transition hover:bg-zinc-200"
                        >
                            Explore Event
                            <FaExternalLinkAlt  />
                        </Link>

                    </div>
                </motion.section>

            </main>

            {/* FOOTER */}
            <motion.footer variants={fadeUpVariants} className="mt-10 border-t border-white/10 bg-[#09090b] text-white">

                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

                    <div className="flex flex-col md:flex-row justify-between gap-8">

                        <div className="max-w-sm">

                            <div className="flex items-center gap-3 mb-4">
                                <img src="/favicon-48.png" alt="" className="h-11 w-11 rounded-xl object-contain" />

                                <span className="text-2xl font-black">
                                    CodeClash
                                </span>
                            </div>

                            <p className="text-sm leading-7 text-zinc-400">
                                Discover experiences, connect with people,
                                and make every moment count.
                            </p>

                        </div>

                        <div>
                            <h4 className="font-bold mb-4">
                                Explore
                            </h4>

                            <p className="text-sm text-zinc-400">
                                Discover upcoming events and unforgettable experiences.
                            </p>
                        </div>

                    </div>

                    <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-sm text-zinc-500 sm:flex-row">
                        <p>
                            © {new Date().getFullYear()} CodeClash. All rights reserved.
                        </p>

                        <p>
                            Made for unforgettable experiences.
                        </p>
                    </div>

                </div>

            </motion.footer>

        </motion.div>
        </MotionConfig>
    );
};

export default Home;
