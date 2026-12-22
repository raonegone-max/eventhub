import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <footer className="relative z-10 w-full border-t border-cyan-400/15 bg-[#070912]/90 backdrop-blur-md text-[#94A3B8] mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

                    {/* Brand Column */}
                    <div className="md:col-span-6 space-y-4">
                        <Link to="/" className="inline-flex items-center gap-2.5">
                            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M5 5l6 6M19 5l-6 6M5 19l6-6M19 19l-6-6" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
                                <circle cx="5" cy="5" r="2.2" fill="#38BDF8" />
                                <circle cx="19" cy="5" r="2.2" fill="#3B82F6" />
                                <circle cx="5" cy="19" r="2.2" fill="#3B82F6" />
                                <circle cx="19" cy="19" r="2.2" fill="#38BDF8" />
                                <circle cx="12" cy="12" r="2" fill="#F4F7FF" />
                            </svg>
                            <span className="font-bold text-base tracking-tight text-[#F4F7FF]">
                                EventHub
                            </span>
                        </Link>

                        <p className="text-sm text-[#94A3B8] max-w-sm leading-relaxed">
                            Campus event discovery, verified organizer hosting, and instant digital QR passes built for student communities.
                        </p>

                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1424]/80 border border-cyan-400/25 font-mono text-[11px] text-[#38BDF8] shadow-[0_0_16px_rgba(6,182,212,0.12)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.9)]" />
                            <span>SYSTEM ONLINE · QR CHECK-IN READY</span>
                        </div>
                    </div>

                    {/* Quick Explore */}
                    <div className="md:col-span-3">
                        <h4 className="font-mono text-xs font-semibold tracking-wider text-[#F4F7FF] uppercase mb-3">
                            Explore
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/events" className="hover:text-[#F4F7FF] transition-colors">
                                    All Upcoming Events
                                </Link>
                            </li>
                            <li>
                                <Link to="/events?search=hackathon" className="hover:text-[#F4F7FF] transition-colors">
                                    Tech &amp; Hackathons
                                </Link>
                            </li>
                            <li>
                                <Link to="/events?search=music" className="hover:text-[#F4F7FF] transition-colors">
                                    Music &amp; Arts
                                </Link>
                            </li>
                            <li>
                                <Link to="/events?search=workshop" className="hover:text-[#F4F7FF] transition-colors">
                                    Workshops
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Platform & Account */}
                    <div className="md:col-span-3">
                        <h4 className="font-mono text-xs font-semibold tracking-wider text-[#F4F7FF] uppercase mb-3">
                            Platform
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/events/create" className="hover:text-[#F4F7FF] transition-colors">
                                    Host an Event
                                </Link>
                            </li>
                            <li>
                                <Link to="/my-rsvps" className="hover:text-[#F4F7FF] transition-colors">
                                    My Digital Passes
                                </Link>
                            </li>
                            <li>
                                <Link to="/my-events" className="hover:text-[#F4F7FF] transition-colors">
                                    Organizer Console
                                </Link>
                            </li>
                            <li>
                                <Link to="/register" className="hover:text-[#F4F7FF] transition-colors">
                                    Create Account
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-400/16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#94A3B8]">
                    <p>© <span className="font-mono">{new Date().getFullYear()}</span> EventHub. All rights reserved.</p>
                    <p className="font-mono text-[11px]">CAMPUS TICKETING · VERIFIED PASSES</p>
                </div>
            </div>
        </footer>
    )
}
