import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { QRCodeSVG } from "qrcode.react"
import { useAuth } from "../api/AuthContext"
import { getEvents } from "../api/axios"
import TicketCard from "../components/TicketCard"
import EventDetailDrawer from "../components/EventDetailDrawer"
import { RevealSection, usePointerTilt } from "../utils/motion"
import {
    Calendar,
    ArrowRight,
    Check,
    QrCode,
    ShieldCheck,
    SlidersHorizontal,
    Ticket,
    Users,
    CheckCircle2,
    Zap,
    ChevronDown
} from "lucide-react"

export default function Home() {
    const { isLoggedIn, isOrganizer } = useAuth()
    const [recentEvents, setRecentEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [activePassIndex, setActivePassIndex] = useState(0)
    const [passExpanded, setPassExpanded] = useState(false)
    const [activityOpen, setActivityOpen] = useState(false)
    const [selectedEvent, setSelectedEvent] = useState(null)
    const stackTilt = usePointerTilt(5)

    useEffect(() => {
        async function fetchRecent() {
            try {
                const data = await getEvents()
                if (data && data.events) {
                    setRecentEvents(data.events.slice(0, 3))
                }
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        fetchRecent()
    }, [])

    const organizerCtaPath = isOrganizer
        ? "/events/create"
        : isLoggedIn
            ? "/account-access"
            : "/register"

    const primaryPassData = recentEvents[0] || {
        _id: "EVH-2026-881",
        title: "HACKATHON 2026",
        date: "2026-12-11T09:00:00.000Z",
        location: "VIPS · Campus Arena"
    }
    const secondaryPassData = recentEvents[1] || {
        _id: "FEST-402",
        title: "CAMPUS MUSIC FEST",
        date: "2026-12-12T18:30:00.000Z",
        location: "Main Amphitheater"
    }

    const activePass = activePassIndex === 0 ? primaryPassData : secondaryPassData
    const queuedPass = activePassIndex === 0 ? secondaryPassData : primaryPassData

    const frontDateObj = new Date(activePass.date)
    const frontDateStr = !isNaN(frontDateObj.getTime())
        ? frontDateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()
        : "DEC 11, 2026"
    const formatPassId = (ev, fallbackId) =>
        ev?._id?.startsWith("EVH-") || ev?._id?.startsWith("FEST-")
            ? `PASS-${ev._id}`
            : `PASS-${(ev?._id || fallbackId).slice(-8).toUpperCase()}`

    const frontPassId = formatPassId(activePass, activePassIndex === 0 ? "EVH-2026-881" : "FEST-402")
    const backPassId = formatPassId(queuedPass, activePassIndex === 0 ? "FEST-402" : "EVH-2026-881")

    const liveFeedItems = [
        {
            initials: "A",
            actor: "aryan",
            action: "+ 42 others joined",
            event: primaryPassData.title,
            time: "1m ago",
            tone: "from-[#2563EB] to-[#06B6D4]"
        },
        {
            initials: "M",
            actor: "meera",
            action: "checked in at Gate A",
            event: secondaryPassData.title,
            time: "4m ago",
            tone: "from-[#6366F1] to-[#3B82F6]"
        },
        {
            initials: "S",
            actor: "siddharth",
            action: "claimed QR pass for",
            event: recentEvents[2]?.title || "AI & Robotics Seminar",
            time: "9m ago",
            tone: "from-[#0EA5E9] to-[#2563EB]"
        }
    ]

    function handleTogglePassStack() {
        setActivePassIndex((prev) => (prev === 0 ? 1 : 0))
        setPassExpanded(true)
    }

    return (
        <div className="text-[#F4F7FF]">

            {/* HERO SECTION */}
            <section className="relative overflow-hidden">
                {/* Volumetric cobalt & cyan wash behind right-hand ticket stage */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -left-20 w-[560px] h-[480px]"
                    style={{
                        background: "radial-gradient(circle at 35% 40%, rgba(37, 99, 235, 0.10), rgba(99, 102, 241, 0.06) 45%, transparent 72%)"
                    }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-12 w-[760px] h-[600px]"
                    style={{
                        background: "radial-gradient(circle at 60% 45%, rgba(37, 99, 235, 0.22), rgba(6, 182, 212, 0.11) 42%, rgba(99, 102, 241, 0.07) 64%, transparent 78%)"
                    }}
                />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 md:pt-16 md:pb-12">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

                        {/* Left (cols 1-6): Interactive Live Activity Toggle, Headline, Subtitle, CTAs, Metric Row */}
                        <div className="lg:col-span-6 space-y-6">
                            <div>
                                <button
                                    type="button"
                                    aria-expanded={activityOpen}
                                    onClick={() => setActivityOpen((open) => !open)}
                                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0C1D2E]/85 backdrop-blur-md border border-teal-400/35 hover:border-cyan-400/65 text-xs font-medium text-[#CBD5E1] shadow-[0_0_20px_rgba(20,184,166,0.12)] transition-all cursor-pointer"
                                >
                                    <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                    <span>Live Campus Discoveries</span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-[#38BDF8] transition-transform duration-200 ${activityOpen ? "rotate-180" : ""}`} />
                                </button>

                                {/* Click-driven Live Activity expandable feed drawer */}
                                <div className="accordion-panel" data-open={activityOpen ? "true" : "false"}>
                                    <div className="accordion-inner">
                                        {activityOpen && (
                                            <div className="mt-3 rounded-xl bg-[#0E1424]/88 backdrop-blur-md border border-cyan-400/25 p-4 space-y-3 shadow-[0_14px_32px_-12px_rgba(37,99,235,0.3)]">
                                                <div className="flex items-center justify-between border-b border-slate-400/15 pb-2.5">
                                                    <div className="inline-flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.95)] animate-pulse motion-reduce:animate-none" />
                                                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                                                            Live Activity Feed
                                                        </span>
                                                    </div>
                                                    <span className="font-mono text-[10px] text-[#94A3B8]">
                                                        REAL-TIME CHECK-INS
                                                    </span>
                                                </div>

                                                <ul className="space-y-2">
                                                    {liveFeedItems.map((item, idx) => (
                                                        <li
                                                            key={item.actor}
                                                            style={{ "--stagger-index": idx }}
                                                            className="stagger-item flex items-center justify-between gap-3 rounded-lg bg-[#070912]/65 border border-slate-400/12 px-3 py-2 text-xs"
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${item.tone} shrink-0 flex items-center justify-center font-mono text-[10px] font-bold text-white`}>
                                                                    {item.initials}
                                                                </span>
                                                                <p className="truncate text-[#CBD5E1]">
                                                                    <strong className="text-[#F4F7FF]">{item.actor}</strong>{" "}
                                                                    <span className="text-[#94A3B8]">{item.action}</span>{" "}
                                                                    <span className="font-medium text-[#38BDF8]">{item.event}</span>
                                                                </p>
                                                            </div>
                                                            <span className="font-mono text-[10px] text-[#94A3B8] shrink-0">
                                                                {item.time}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#F4F7FF] leading-[1.06]">
                                <span className="hero-mask-wrap block">
                                    <span className="hero-line-reveal hero-delay-1">
                                        Where Campus Life
                                    </span>
                                </span>
                                <span className="hero-mask-wrap block">
                                    <span className="hero-line-reveal hero-delay-2 text-[#4F86FF]">
                                        Happens.
                                    </span>
                                </span>
                            </h1>

                            <p className="text-[#94A3B8] text-base sm:text-lg max-w-lg leading-relaxed">
                                Discover hackathons, cultural festivals, tech workshops, and student meetups. Instant RSVP, digital ticket passes, and real-time check-ins.
                            </p>

                            <div className="flex flex-wrap items-center gap-3.5 pt-1">
                                <Link
                                    to="/events"
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] shadow-[0_0_26px_rgba(37,99,235,0.45)] hover:shadow-[0_0_32px_rgba(59,130,246,0.6)] transition-all"
                                >
                                    <span>Discover Events</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>

                                <Link
                                    to={organizerCtaPath}
                                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm bg-[#0E1424]/85 backdrop-blur-md hover:border-cyan-400/50 hover:bg-[#131C32] text-[#F4F7FF] border border-slate-400/25 transition-all"
                                >
                                    <span>{isOrganizer ? "Host an Event" : "Become an Organizer"}</span>
                                </Link>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#94A3B8]">
                                <span className="inline-flex items-center gap-1.5">
                                    <Ticket className="w-3.5 h-3.5 text-[#94A3B8]" />
                                    <strong className="font-mono text-[#E2E8F0] font-semibold">15,000+</strong> digital passes issued
                                </span>
                                <span className="text-slate-600">·</span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                                    <strong className="font-mono text-[#E2E8F0] font-semibold">40+</strong> campus clubs active
                                </span>
                                <span className="text-slate-600">·</span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#94A3B8]" />
                                    <strong className="font-mono text-[#E2E8F0] font-semibold">99.8%</strong> check-in rate
                                </span>
                            </div>
                        </div>

                        {/* Right (cols 7-12): Click-Interactive Angled 3-Layer Dual-Ticket Stack */}
                        <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
                            <div
                                onMouseMove={stackTilt.onMouseMove}
                                onMouseLeave={stackTilt.onMouseLeave}
                                style={stackTilt.style}
                                className="ticket-stage relative w-full max-w-lg pt-10 pb-8 sm:pr-4"
                            >
                                {/* Ambient cyan/cobalt aura directly behind tilted tickets */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-4 rounded-full opacity-70 blur-3xl"
                                    style={{
                                        background: "radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, rgba(37, 99, 235, 0.22) 45%, transparent 75%)"
                                    }}
                                />

                                {/* Verified Pill Anchored Above Right Edge */}
                                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111C33]/90 backdrop-blur-md border border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.22)] font-mono text-[10px] font-semibold text-[#CBD5E1] uppercase tracking-wider absolute top-2 right-10 z-30">
                                    <Check className="w-3 h-3 text-[#38BDF8]" />
                                    <span>ACTIVE PASS VERIFIED</span>
                                </div>

                                {/* Back-Right Dark Pass (fans wider when clicked) */}
                                <div
                                    aria-hidden="true"
                                    className={`hidden sm:flex items-end justify-end absolute top-14 left-10 right-0 h-52 rounded-2xl bg-[#0D1322]/90 border border-slate-400/15 p-5 shadow-[0_20px_50px_rgba(2,6,23,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                        passExpanded ? "rotate-[9deg] translate-x-3 translate-y-2" : "rotate-[5deg]"
                                    }`}
                                >
                                    <div className="p-1.5 rounded-md bg-white/10 border border-slate-400/20 opacity-45">
                                        <QrCode className="w-9 h-9 text-[#94A3B8]" />
                                    </div>
                                </div>

                                {/* Secondary Stacked Pass Behind (swaps with active front pass on click) */}
                                <div
                                    aria-hidden="true"
                                    className={`hidden sm:flex flex-col justify-between absolute top-7 left-3 right-6 h-52 rounded-2xl bg-gradient-to-br from-[#231F4B]/85 via-[#141735]/90 to-[#0B1024]/95 backdrop-blur-lg border border-indigo-400/30 p-5 shadow-[0_18px_45px_rgba(2,6,23,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                        passExpanded ? "-rotate-[10deg] -translate-x-2 -translate-y-2" : "-rotate-[7deg]"
                                    }`}
                                >
                                    <div className="flex items-center justify-between pl-14">
                                        <span className="font-sans text-xs sm:text-sm font-bold tracking-wide text-[#E2E8F0] uppercase truncate pr-28">
                                            {queuedPass.title}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between font-mono text-[10px] text-[#94A3B8]/80 border-t border-dashed border-indigo-300/20 pt-3">
                                        <span>{backPassId}</span>
                                        <span>{queuedPass.location}</span>
                                    </div>
                                </div>

                                {/* Interactive Front Ticket Pass Button (click to cycle & fan stack) */}
                                <button
                                    type="button"
                                    onClick={handleTogglePassStack}
                                    aria-expanded={passExpanded}
                                    aria-label={`Active pass ${activePass.title}. Click to cycle pass stack and inspect gate details.`}
                                    className={`ticket-sheen relative z-20 mt-8 w-full text-left rounded-2xl bg-gradient-to-br from-[#17355E]/88 via-[#102344]/90 to-[#0A162D]/94 backdrop-blur-xl border border-[rgba(56,189,248,0.55)] shadow-[0_0_40px_rgba(6,182,212,0.28),0_24px_54px_rgba(2,6,23,0.75),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                                        passExpanded ? "sm:-rotate-[3deg]" : "sm:-rotate-[6deg]"
                                    }`}
                                >
                                    <div key={frontPassId} className="panel-swap-enter grid grid-cols-12 items-stretch">

                                        {/* Left Barcode Strip + Semicircular Ticket Notch */}
                                        <div className="col-span-3 relative border-r border-dashed border-cyan-300/30 bg-[#081326]/55 p-4 flex flex-col items-center justify-center">
                                            <div className="hidden sm:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-8 rounded-r-full bg-[#070912] border-y border-r border-[rgba(56,189,248,0.55)]" />
                                            <div className="flex flex-col gap-1 w-9">
                                                {[8, 3, 6, 2, 9, 4, 7, 3, 8, 5, 2, 7, 4, 9, 3, 6, 4].map((w, idx) => (
                                                    <div
                                                        key={idx}
                                                        className={`rounded-[1px] ${idx % 4 === 0 ? "bg-[#E2E8F0]/90" : "bg-[#CBD5E1]/70"}`}
                                                        style={{ height: `${Math.max(2, Math.round(w / 2.2))}px`, width: "100%" }}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        {/* Center Event Pass Details */}
                                        <div className="col-span-6 p-5 flex flex-col justify-between space-y-4">
                                            <div className="space-y-2">
                                                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/40 font-mono text-[10px] font-semibold text-[#BAE6FD]">
                                                    {frontPassId}
                                                </span>
                                                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F7FF] uppercase leading-tight line-clamp-2">
                                                    {activePass.title}
                                                </h2>
                                            </div>

                                            <div className="space-y-1 text-xs">
                                                <p className="font-mono text-[#E2E8F0] font-medium">
                                                    {frontDateStr}
                                                </p>
                                                <p className="text-[#94A3B8] truncate">
                                                    {activePass.location}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right Glowing Cyan QR Frame + Edge Notch */}
                                        <div className="col-span-3 relative p-4 flex flex-col items-center justify-end">
                                            <div className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-8 rounded-l-full bg-[#070912] border-y border-l border-[rgba(56,189,248,0.55)]" />
                                            <div className="relative p-1.5 rounded-lg bg-[#0B2340] border border-cyan-400/60 shadow-[0_0_24px_rgba(6,182,212,0.35)] overflow-hidden">
                                                <QRCodeSVG
                                                    value={`EVENTHUB-${frontPassId}`}
                                                    size={58}
                                                    bgColor="#0B2340"
                                                    fgColor="#BAE6FD"
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className="qr-scan-highlight pointer-events-none absolute left-1 right-1 h-0.5 bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.95)]"
                                                />
                                            </div>
                                        </div>

                                    </div>
                                </button>
                            </div>

                            {/* Expandable Pass-Details Strip (revealed on ticket click) */}
                            <div className="w-full max-w-lg accordion-panel" data-open={passExpanded ? "true" : "false"}>
                                <div className="accordion-inner">
                                    {passExpanded && (
                                        <div className="panel-swap-enter mt-1 rounded-xl bg-[#0E1424]/90 backdrop-blur-md border border-cyan-400/30 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                                                <span className="text-[#94A3B8]">
                                                    GATE: <strong className="text-[#F4F7FF]">{activePassIndex === 0 ? "NORTH-A2" : "AMPHI-B1"}</strong>
                                                </span>
                                                <span className="text-[#94A3B8]">
                                                    ID: <strong className="text-[#38BDF8]">{frontPassId}</strong>
                                                </span>
                                                <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4]" />
                                                    QR READY
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={handleTogglePassStack}
                                                    className="px-2.5 py-1 rounded-md border border-cyan-400/20 bg-[#070912]/80 font-mono text-[11px] text-[#CBD5E1] hover:border-cyan-400/50 cursor-pointer"
                                                >
                                                    Switch Pass
                                                </button>
                                                <Link
                                                    to={
                                                        activePass._id?.startsWith("EVH-") || activePass._id?.startsWith("FEST-")
                                                            ? "/events"
                                                            : `/events/${activePass._id}`
                                                    }
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2563EB] hover:bg-[#3B82F6] text-[11px] font-semibold text-white transition-colors"
                                                >
                                                    <span>Open Pass</span>
                                                    <ArrowRight className="w-3 h-3" />
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* TRENDING CAMPUS GATHERINGS */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
                <RevealSection>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F7FF]">
                            Trending Campus Gatherings
                        </h2>

                        <Link
                            to="/events"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B82F6] hover:text-[#38BDF8] transition-colors"
                        >
                            <span>View All Events</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="h-36 rounded-xl bg-[#0E1424] border border-slate-400/16 animate-pulse" />
                            ))}
                        </div>
                    ) : recentEvents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {recentEvents.map((event) => (
                                <TicketCard
                                    key={event._id}
                                    event={event}
                                    compact
                                    onSelect={setSelectedEvent}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="slate-panel rounded-xl p-10 text-center max-w-md mx-auto space-y-3">
                            <Calendar className="w-8 h-8 text-[#38BDF8] mx-auto" />
                            <p className="text-[#F4F7FF] font-semibold">No events scheduled right now.</p>
                            <p className="text-xs text-[#94A3B8]">Be the first organizer to publish an upcoming campus gathering.</p>
                            {isOrganizer && (
                                <Link
                                    to="/events/create"
                                    className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-[#F4F7FF]"
                                >
                                    <span>Create First Event</span>
                                </Link>
                            )}
                        </div>
                    )}
                </RevealSection>
            </section>

            {/* FEATURES SECTION (#features) */}
            <section id="features" className="border-t border-cyan-400/15">
                <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <div className="max-w-xl mb-8">
                        <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8] mb-1.5">
                            Platform Architecture
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7FF]">
                            Built for end-to-end campus operations
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="slate-panel rounded-xl p-6 space-y-3">
                            <div className="w-9 h-9 rounded-lg bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center text-[#3B82F6]">
                                <QrCode className="w-4 h-4" />
                            </div>
                            <h3 className="text-base font-bold text-[#F4F7FF]">Instant Digital QR Passes</h3>
                            <p className="text-sm text-[#94A3B8] leading-relaxed">
                                Students RSVP in one click and receive a unique scannable QR pass while capacity limits are enforced server-side.
                            </p>
                        </div>

                        <div className="slate-panel rounded-xl p-6 space-y-3">
                            <div className="w-9 h-9 rounded-lg bg-[#38BDF8]/12 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                            <h3 className="text-base font-bold text-[#F4F7FF]">Verified Organizer Approval</h3>
                            <p className="text-sm text-[#94A3B8] leading-relaxed">
                                Clubs apply from their account workspace and unlock event publishing once approved by campus administrators.
                            </p>
                        </div>

                        <div className="slate-panel rounded-xl p-6 space-y-3">
                            <div className="w-9 h-9 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30 flex items-center justify-center text-[#A5B4FC]">
                                <SlidersHorizontal className="w-4 h-4" />
                            </div>
                            <h3 className="text-base font-bold text-[#F4F7FF]">Live Door Check-In &amp; Analytics</h3>
                            <p className="text-sm text-[#94A3B8] leading-relaxed">
                                Organizers track registration fill rates, scan attendee passes at the venue door, and monitor live turnout.
                            </p>
                        </div>
                    </div>
                </RevealSection>
            </section>

            {/* PRICING / ACCESS SECTION (#pricing) */}
            <section id="pricing" className="border-t border-cyan-400/15">
                <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <div className="slate-panel rounded-xl p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        <div className="lg:col-span-8 space-y-3">
                            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#2563EB]/15 border border-[#2563EB]/30 font-mono text-[11px] text-[#93C5FD] uppercase">
                                Free for Campus Communities
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7FF]">
                                Zero ticketing fees for students and recognized clubs.
                            </h2>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs text-[#94A3B8]">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                                    Unlimited free student passes
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                                    Cloudinary banner hosting
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                                    Live QR gate verification
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-4 flex lg:justify-end">
                            <Link
                                to={organizerCtaPath}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] shadow-[0_0_24px_rgba(37,99,235,0.35)] transition-all"
                            >
                                <span>{isOrganizer ? "Open Event Studio" : "Get Started Free"}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </RevealSection>
            </section>
            <EventDetailDrawer
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </div>
    )
}
