import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../api/AuthContext"

import {
    LogOut,
    Menu,
    X,
    ArrowLeftRight,
    Ticket
} from "lucide-react"

export default function Navbar() {
    const { user, isLoggedIn, isOrganizer, logout, switchRole } = useAuth()

    const location = useLocation()
    const navigate = useNavigate()

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [switching, setSwitching] = useState(false)

    const isActive = (path) => location.pathname === path

    const hostPath = isOrganizer
        ? "/events/create"
        : isLoggedIn
            ? "/account-access"
            : "/register"

    async function handleLogout() {
        await logout()
        setMobileMenuOpen(false)
        navigate("/")
    }

    async function handleSwitchRole() {
        if (switching) return

        const target = isOrganizer ? "student" : "organizer"

        setSwitching(true)
        const ok = await switchRole(target)
        setSwitching(false)

        if (!ok) {
            alert("Couldn't switch role. Please try again.")
            return
        }

        setMobileMenuOpen(false)

        const organizerOnly =
            /^\/(organizer-dashboard|my-events|events\/create|events\/[^/]+\/(edit|checkin))/

        if (target === "student" && organizerOnly.test(location.pathname)) {
            navigate("/events")
        }
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b border-cyan-400/15 bg-[#070912]/80 backdrop-blur-xl shadow-[0_1px_24px_rgba(37,99,235,0.08)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Left: EventHub Geometric Mark + Wordmark */}
                    <Link
                        to="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 group"
                    >
                        <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M5 5l6 6M19 5l-6 6M5 19l6-6M19 19l-6-6" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
                            <circle cx="5" cy="5" r="2.2" fill="#38BDF8" />
                            <circle cx="19" cy="5" r="2.2" fill="#3B82F6" />
                            <circle cx="5" cy="19" r="2.2" fill="#3B82F6" />
                            <circle cx="19" cy="19" r="2.2" fill="#38BDF8" />
                            <circle cx="12" cy="12" r="2" fill="#F4F7FF" />
                        </svg>
                        <span className="font-bold text-lg tracking-tight text-[#F4F7FF]">
                            EventHub
                        </span>
                    </Link>

                    {/* Center Navigation Links with Active Dot Indicator */}
                    <nav className="hidden md:flex items-center gap-8">
                        <Link
                            to="/events"
                            className={`relative py-1 text-sm font-medium transition-colors ${
                                isActive("/events") || isActive("/")
                                    ? "text-[#F4F7FF]"
                                    : "text-[#94A3B8] hover:text-[#F4F7FF]"
                            }`}
                        >
                            <span>Explore Events</span>
                            {(isActive("/events") || isActive("/")) && (
                                <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.9)]" />
                            )}
                        </Link>

                        <Link
                            to={hostPath}
                            className={`relative py-1 text-sm font-medium transition-colors ${
                                isActive("/events/create")
                                    ? "text-[#F4F7FF]"
                                    : "text-[#94A3B8] hover:text-[#F4F7FF]"
                            }`}
                        >
                            <span>Host an Event</span>
                            {isActive("/events/create") && (
                                <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_rgba(56,189,248,0.9)]" />
                            )}
                        </Link>

                        <Link
                            to="/#features"
                            className="text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                        >
                            Features
                        </Link>

                        <Link
                            to="/#pricing"
                            className="text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                        >
                            Pricing
                        </Link>
                    </nav>

                    {/* Right Side Controls */}
                    <div className="hidden md:flex items-center gap-4">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/my-rsvps"
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                        isActive("/my-rsvps")
                                            ? "border-cyan-400/60 bg-[#0E1424]/90 text-[#F4F7FF] shadow-[0_0_16px_rgba(6,182,212,0.22)]"
                                            : "border-slate-400/16 bg-[#0E1424]/70 text-[#94A3B8] hover:text-[#F4F7FF] hover:border-cyan-400/35"
                                    }`}
                                >
                                    <Ticket className="w-3.5 h-3.5 text-[#38BDF8]" />
                                    <span>My Passes</span>
                                </Link>

                                {isOrganizer && (
                                    <Link
                                        to="/organizer-dashboard"
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                            isActive("/organizer-dashboard") || isActive("/my-events")
                                                ? "border-[#3B82F6]/70 bg-[#0E1424]/90 text-[#F4F7FF] shadow-[0_0_16px_rgba(59,130,246,0.24)]"
                                                : "border-slate-400/16 bg-[#0E1424]/70 text-[#94A3B8] hover:text-[#F4F7FF] hover:border-[#3B82F6]/40"
                                        }`}
                                    >
                                        Dashboard
                                    </Link>
                                )}

                                <div className="flex items-center gap-2 pl-3 border-l border-slate-400/16">
                                    <div className="flex flex-col text-right">
                                        <span className="text-xs font-medium text-[#F4F7FF] leading-tight truncate max-w-24">
                                            {user?.name}
                                        </span>
                                        <span className="font-mono text-[10px] text-[#38BDF8] uppercase">
                                            {isOrganizer ? "Organizer" : "Student"}
                                        </span>
                                    </div>

                                    <button
                                        onClick={handleSwitchRole}
                                        disabled={switching}
                                        title={isOrganizer ? "Switch to Student mode" : "Switch to Organizer mode"}
                                        aria-label="Switch role mode"
                                        className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F4F7FF] bg-[#0E1424] border border-slate-400/16 hover:border-[#3B82F6] transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        <ArrowLeftRight className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                        onClick={handleLogout}
                                        title="Sign Out"
                                        aria-label="Sign Out"
                                        className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F4F7FF] bg-[#0E1424] border border-slate-400/16 transition-colors cursor-pointer"
                                    >
                                        <LogOut className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-5">
                                <Link
                                    to="/login"
                                    className="text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-1.5 rounded-lg text-sm font-semibold text-[#F4F7FF] bg-[#2563EB]/15 border border-[#3B82F6] hover:bg-[#2563EB] transition-colors"
                                >
                                    Join Hub
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Hamburger Button */}
                    <div className="flex md:hidden items-center gap-2">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F4F7FF] border border-slate-400/16 bg-[#0E1424]"
                            aria-label="Toggle navigation menu"
                        >
                            {mobileMenuOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Drawer Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-cyan-400/15 bg-[#070912]/95 backdrop-blur-xl px-4 pt-3 pb-5 space-y-3">
                    <nav className="flex flex-col space-y-1">
                        <Link
                            to="/events"
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#F4F7FF] hover:bg-[#0E1424]"
                        >
                            Explore Events
                        </Link>
                        <Link
                            to={hostPath}
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:bg-[#0E1424]"
                        >
                            Host an Event
                        </Link>
                        <Link
                            to="/#features"
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:bg-[#0E1424]"
                        >
                            Features
                        </Link>
                        <Link
                            to="/#pricing"
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:bg-[#0E1424]"
                        >
                            Pricing
                        </Link>

                        {isLoggedIn && (
                            <Link
                                to="/my-rsvps"
                                onClick={() => setMobileMenuOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#38BDF8] hover:bg-[#0E1424]"
                            >
                                My Passes
                            </Link>
                        )}

                        {isOrganizer && (
                            <Link
                                to="/organizer-dashboard"
                                onClick={() => setMobileMenuOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:bg-[#0E1424]"
                            >
                                Organizer Dashboard
                            </Link>
                        )}

                        {isOrganizer && (
                            <Link
                                to="/my-events"
                                onClick={() => setMobileMenuOpen(false)}
                                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:bg-[#0E1424]"
                            >
                                My Events
                            </Link>
                        )}

                        {isLoggedIn && (
                            <button
                                onClick={handleSwitchRole}
                                disabled={switching}
                                className="px-3 py-2.5 text-left text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] cursor-pointer disabled:opacity-50"
                            >
                                {isOrganizer ? "Switch to Student mode" : "Switch to Organizer mode"}
                            </button>
                        )}
                    </nav>

                    <div className="pt-3 border-t border-slate-400/16">
                        {isLoggedIn ? (
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#F4F7FF]">{user?.name}</p>
                                    <p className="font-mono text-xs text-[#38BDF8] uppercase">{user?.role}</p>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-400/16 text-[#94A3B8] hover:text-[#F4F7FF]"
                                >
                                    Sign out
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <Link
                                    to="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="py-2 rounded-lg text-center text-sm font-medium text-[#94A3B8] border border-slate-400/16"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="py-2 rounded-lg text-center text-sm font-semibold bg-[#2563EB] text-[#F4F7FF]"
                                >
                                    Join Hub
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}
