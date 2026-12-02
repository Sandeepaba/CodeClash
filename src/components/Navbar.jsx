import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authContext.jsx';
import { FaBars, FaTimes } from 'react-icons/fa';
import { motion, MotionConfig } from 'framer-motion';

const navVariants = {
    hidden: { y: -80, opacity: 0 },
    show: {
        y: 0,
        opacity: 1,
        transition: { type: 'spring', stiffness: 120, damping: 18, when: 'beforeChildren', staggerChildren: 0.08 },
    },
};

const itemVariants = {
    hidden: { y: -12, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } },
};

const NavLink = ({ to, children, onClick }) => (
    <motion.div variants={itemVariants}>
        <Link
            to={to}
            onClick={onClick}
            className="group relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium tracking-wide text-zinc-400 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
            {children}
            <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-gradient-to-r from-white/80 to-white/20 transition-transform duration-300 ease-out group-hover:scale-x-100" />
        </Link>
    </motion.div>
);

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 640px)').matches);

    useEffect(() => {
        const desktopQuery = window.matchMedia('(min-width: 640px)');
        const updateViewport = (event) => {
            setIsDesktop(event.matches);
            setIsMenuOpen(false);
        };

        desktopQuery.addEventListener('change', updateViewport);
        return () => desktopQuery.removeEventListener('change', updateViewport);
    }, []);

    const closeMenu = () => setIsMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate('/login');
    };

    return (
        <MotionConfig reducedMotion="user">
            <motion.nav
                variants={navVariants}
                initial="hidden"
                animate="show"
                aria-label="Main navigation"
                className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5"
            >
                <div className="mx-auto max-w-7xl">
                    <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.12] bg-zinc-950/85 px-4 py-3 shadow-[0_16px_50px_-24px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:px-6">
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.09),transparent_38%)]" />
                        <motion.div variants={itemVariants}>
                            <Link
                                to="/"
                                className="group relative flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                            >
                                <motion.span
                                    whileHover={{ rotate: [0, -14, 10, -6, 0], scale: 1.08 }}
                                    transition={{ duration: 0.6 }}
                                    className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.12)]"
                                >
                                    <img src="/favicon-48.png" alt="" className="h-full w-full object-contain" />
                                </motion.span>
                                <span className="text-[1.35rem] font-black tracking-[-0.06em] text-white">CodeClash</span>
                            </Link>
                        </motion.div>

                        {!isDesktop && (
                            <motion.button
                                type="button"
                                onClick={() => setIsMenuOpen((open) => !open)}
                                whileTap={{ scale: 0.95 }}
                                aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                                aria-expanded={isMenuOpen}
                                aria-controls="primary-navigation"
                                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                            >
                                {isMenuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
                            </motion.button>
                        )}

                        <div
                            id="primary-navigation"
                            style={{ display: isDesktop || isMenuOpen ? 'flex' : 'none' }}
                            className={`relative border border-white/[0.08] bg-black/35 ${isDesktop ? 'w-auto flex-row items-center justify-center gap-1.5 rounded-full p-1' : 'w-full flex-col items-stretch gap-1 rounded-2xl p-2'}`}
                        >
                            <NavLink to="/event" onClick={closeMenu}>Event</NavLink>

                            {user ? (
                                <>
                                    <NavLink to={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={closeMenu}>Dashboard</NavLink>

                                    <motion.div variants={itemVariants}>
                                        <motion.button
                                            onClick={handleLogout}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:bg-white/[0.1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                                        >
                                            Logout
                                        </motion.button>
                                    </motion.div>
                                </>
                            ) : (
                                <>
                                    <NavLink to="/login" onClick={closeMenu}>Login</NavLink>

                                    <motion.div variants={itemVariants}>
                                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                            <Link
                                                to="/register"
                                                onClick={closeMenu}
                                                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black shadow-[0_4px_18px_rgba(255,255,255,0.12)] transition-colors duration-200 hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                                            >
                                                Sign up
                                                <span aria-hidden="true" className="text-base leading-none">↗</span>
                                            </Link>
                                        </motion.div>
                                    </motion.div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </motion.nav>
        </MotionConfig>
    );
};

export default Navbar;
