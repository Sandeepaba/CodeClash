import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/authContext.jsx';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showEventForm, setShowEventForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', date: '', location: '', category: '', totalSeats: '', ticketPrice: '', image: ''
    });

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/event'),
                api.get('/bookings/admin/all')
            ]);

            setEvents(
                Array.isArray(eventsRes.data)
                    ? eventsRes.data
                    : eventsRes.data.events || []
            );

            setBookings(bookingsRes.data.bookings || []);

            console.log("All Bookings:", bookingsRes.data.bookings);

        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                data: formData.date,
                location: formData.location,
                category: formData.category,
                totalSeats: Number(formData.totalSeats),
                ticketprice: Number(formData.ticketPrice),
                imageUrl: formData.image
            };

            await api.post('/event', payload);

            alert('Event created successfully!');

            setShowEventForm(false);

            setFormData({
                title: '',
                description: '',
                date: '',
                location: '',
                category: '',
                totalSeats: '',
                ticketPrice: '',
                image: ''
            });

            fetchData();

        } catch (error) {
            console.error('Create Event Error:', error.response?.data || error);

            alert(error.response?.data?.message || 'Error creating event');
        }
    };

    const handleDeleteEvent = async (id) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                await api.delete(`/event/${id}`);
                fetchData();
            } catch (error) {
                alert('Error deleting event');
            }
        }
    };

    const handleConfirmBooking = async (id, paymentStatus) => {
        try {
            await api.put(`/bookings/${id}/confirm`, { paymentStatus });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error confirming booking');
        }
    };

    const handleCancelBooking = async (id) => {
        if (window.confirm('Reject this user\'s booking request?')) {
            try {
                await api.put(`/bookings/${id}/reject`);
                fetchData();
            } catch (error) {
                alert(error.response?.data?.message || 'Error rejecting booking');
            }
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
                    Loading admin panel...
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
            className="relative isolate mx-auto my-8 w-full max-w-7xl rounded-3xl bg-[#09090b] p-4 text-zinc-100 before:fixed before:inset-0 before:-z-10 before:bg-[#09090b] sm:p-6"
        >
            <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 flex flex-col items-center justify-between gap-6 rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center shadow-[0_20px_60px_-40px_rgba(255,255,255,0.2)] backdrop-blur-2xl md:flex-row md:p-8 md:text-left"
            >
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">CodeClash control center</p>
                    <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Admin Dashboard</h1>
                    <p className="text-zinc-400">Manage events and manually confirm bookings.</p>
                </div>
                <button
                    onClick={() => setShowEventForm(!showEventForm)}
                    className="w-full rounded-xl bg-white px-6 py-3 font-bold text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.4)] transition hover:bg-zinc-200 md:w-auto"
                >
                    {showEventForm ? 'Cancel Creation' : '+ Create New Event'}
                </button>
            </motion.section>

            {/* Admin Stats Row */}
            <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.08 } } }}
                className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3"
            >
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div>
                        <p className="mb-1 text-sm font-bold uppercase tracking-wider text-zinc-500">Total Revenue</p>
                        <h3 className="text-3xl font-black text-white">₹{bookings.reduce((sum, b) => b.paymentStatus === 'paid' && b.status === 'confirmed' ? sum + b.amount : sum, 0)}</h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-xl font-bold text-white">₹</div>
                </motion.div>
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div>
                        <p className="mb-1 text-sm font-bold uppercase tracking-wider text-zinc-500">Paid Clients</p>
                        <h3 className="text-3xl font-black text-white">{new Set(bookings.filter(b => b.paymentStatus === 'paid' && b.status === 'confirmed').map(b => b.userId?._id)).size}</h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-xl font-bold text-zinc-200">👤</div>
                </motion.div>
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div>
                        <p className="mb-1 text-sm font-bold uppercase tracking-wider text-zinc-500">Pending Requests</p>
                        <h3 className="text-3xl font-black text-white">{bookings.filter(b => b.status === 'pending').length}</h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-xl font-bold text-zinc-200">⏳</div>
                </motion.div>
            </motion.div>

            {showEventForm && (
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-xl backdrop-blur-2xl sm:p-8"
                >
                    <h2 className="mb-6 text-2xl font-bold text-white">Create New Event</h2>
                    <form onSubmit={handleCreateEvent} className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <input required type="text" placeholder="Event Title" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                        <input required type="text" placeholder="Category (e.g., Tech, Music)" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                        <input required type="date" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                        <input required type="text" placeholder="Location" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                        <input required type="number" placeholder="Total Seats" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.totalSeats} onChange={e => setFormData({ ...formData, totalSeats: e.target.value })} />
                        <input required type="number" placeholder="Ticket Price (0 for free)" className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.ticketPrice} onChange={e => setFormData({ ...formData, ticketPrice: e.target.value })} />

                        <div className="md:col-span-2">
                            <input type="text" placeholder="Image URL (Provide any direct link to an image)" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} />
                        </div>

                        <textarea required placeholder="Event Description" className="h-32 rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 focus:ring-2 focus:ring-white/10 md:col-span-2" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                        <button type="submit" className="mt-2 rounded-xl bg-white py-3 font-bold text-black shadow-[0_8px_28px_-12px_rgba(255,255,255,0.4)] transition hover:bg-zinc-200 md:col-span-2">Publish Event</button>
                    </form>
                </motion.div>
            )}

            <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.1 } } }}
                className="grid grid-cols-1 gap-8 lg:grid-cols-2"
            >
                {/* Events Section */}
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} className="flex flex-col">
                    <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-sm text-zinc-200">{events.length}</span>
                        All Events
                    </h2>
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl backdrop-blur-xl">
                        <ul className="max-h-[600px] divide-y divide-white/10 overflow-y-auto">
                            {events.length === 0 ? <li className="p-6 text-center text-zinc-500">No events created yet.</li> :
                                events.map(event => (
                                    <li key={event._id} className="flex flex-col items-start justify-between gap-4 border-b border-white/10 p-5 transition last:border-0 hover:bg-white/[0.04] sm:flex-row sm:items-center">
                                        <div>
                                            <h4 className="mb-1 font-bold leading-tight text-white">{event.title}</h4>
                                            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400">
                                                <span className="flex items-center gap-1 font-medium"><div className="h-2 w-2 rounded-full bg-zinc-400"></div> {new Date(event.date).toLocaleDateString()}</span>
                                                <span className="flex items-center gap-1 font-medium"><div className={`h-2 w-2 rounded-full ${event.availableSeats > 0 ? 'bg-emerald-400' : 'bg-red-400'}`}></div> {event.availableSeats}/{event.totalSeats} seats</span>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDeleteEvent(event._id)} className="w-full shrink-0 rounded-lg border border-red-400/20 px-4 py-2 text-sm font-bold text-red-300 transition hover:bg-red-500/15 hover:text-red-200 sm:w-auto">
                                            Delete
                                        </button>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </motion.div>

                {/* Bookings Section */}
                <motion.div variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} className="flex flex-col">
                    <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-sm font-bold text-zinc-200">{bookings.length}</span>
                        Booking Requests
                    </h2>
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl backdrop-blur-xl">
                        <ul className="max-h-[600px] divide-y divide-white/10 overflow-y-auto">
                            {bookings.length === 0 ? <li className="p-6 text-center text-zinc-500">No bookings yet.</li> :
                                bookings.map(booking => (
                                    <li key={booking._id} className={`border-l-2 p-6 transition hover:bg-white/[0.04] ${booking.status === 'pending' ? 'border-l-amber-300' : booking.status === 'confirmed' ? 'border-l-emerald-300' : 'border-l-red-300'}`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <h4 className="text-lg font-bold leading-tight text-white">{booking.eventId?.title || 'Deleted Event'}</h4>
                                            <div className="flex flex-col gap-1 items-end shrink-0 ml-4">
                                                <span className={`rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-wider ${booking.status === 'confirmed' ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200' : booking.status === 'cancelled' ? 'border-red-400/20 bg-red-500/10 text-red-200' : 'border-amber-400/20 bg-amber-500/10 text-amber-200'}`}>{booking.status}</span>
                                                {booking.status !== 'cancelled' && <span className={`rounded-md border px-2 py-1 text-[10px] font-black uppercase tracking-wider ${booking.paymentStatus === 'paid' ? 'border-sky-400/20 bg-sky-500/10 text-sky-200' : 'border-white/10 bg-white/[0.06] text-zinc-300'}`}>{booking.paymentStatus.replace('_', ' ')}</span>}
                                            </div>
                                        </div>
                                        <div className="mb-3 rounded-xl border border-white/10 bg-black/20 p-3 text-sm">
                                            <p className="mb-1 flex items-center gap-2 text-zinc-300">
                                                <span className="w-16 shrink-0 text-xs font-bold uppercase text-zinc-500">User:</span>
                                                <span className="font-semibold">{booking.userId?.name}</span>
                                                <span className="text-zinc-500">({booking.userId?.email})</span>
                                            </p>
                                            <p className="mb-1 flex items-center gap-2 text-zinc-300">
                                                <span className="w-16 shrink-0 text-xs font-bold uppercase text-zinc-500">Amount:</span>
                                                <span className="font-semibold">{booking.amount === 0 ? 'Free' : `₹${booking.amount}`}</span>
                                            </p>
                                            <p className="mb-1 flex items-center gap-2 text-zinc-300">
                                                <span className="w-16 shrink-0 text-xs font-bold uppercase text-zinc-500">Date:</span>
                                                <span>{new Date(booking.bookedAt).toLocaleString()}</span>
                                            </p>
                                            {booking.eventId && (
                                                <p className="mt-2 flex items-center gap-2 border-t border-white/10 pt-2 text-zinc-300">
                                                    <span className="w-16 shrink-0 text-xs font-bold uppercase text-zinc-500">Seats:</span>
                                                    <span className={`font-bold ${booking.eventId.availableSeats > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{booking.eventId.availableSeats}</span> remaining of {booking.eventId.totalSeats}
                                                </p>
                                            )}
                                        </div>

                                        {/* Action buttons for admin */}
                                        {booking.status === 'pending' && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <button onClick={() => handleConfirmBooking(booking._id, 'paid')} className="min-w-[120px] flex-1 rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-200 shadow-sm transition hover:bg-emerald-500/20">
                                                    ✓ Approve as Paid
                                                </button>
                                                <button onClick={() => handleConfirmBooking(booking._id, 'non_paid')} className="min-w-[120px] flex-1 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2.5 text-xs font-bold text-zinc-200 shadow-sm transition hover:bg-white/[0.12]">
                                                    ✓ Approve Undecided
                                                </button>
                                                <button onClick={() => handleCancelBooking(booking._id)} className="w-[80px] rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-200 transition hover:bg-red-500/20">
                                                    ✕ Reject
                                                </button>
                                            </div>
                                        )}
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </motion.div>
            </motion.div>
        </motion.div>
            </MotionConfig>
    );
};

export default AdminDashboard;