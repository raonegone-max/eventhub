import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { getEventById, createRSVP, deleteEvent } from "../api/axios"
import { useAuth } from "../api/AuthContext"
import { getEventCategory } from "../utils/eventTheme"
import { usePointerTilt, useDialogAccessibility } from "../utils/motion"
import {
    Calendar,
    MapPin,
    ArrowLeft,
    Share2,
    Check,
    Edit3,
    Trash2,
    ScanLine,
    Ticket,
    CheckCircle2,
    AlertCircle,
    ShieldCheck,
    Users,
    Loader2
} from "lucide-react"

export default function EventDetail() {
    const { id } = useParams()
    const { user, isLoggedIn } = useAuth()
    const navigate = useNavigate()
    const passTilt = usePointerTilt(4)
    const deleteDialogRef = useRef(null)

    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)
    const [rsvpMessage, setRsvpMessage] = useState("")
    const [isSuccessRsvp, setIsSuccessRsvp] = useState(false)
    const [rsvpLoading, setRsvpLoading] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [copied, setCopied] = useState(false)

    useDialogAccessibility(showDeleteModal, () => !deleting && setShowDeleteModal(false), deleteDialogRef)

    useEffect(() => {
        async function loadEvent() {
            try {
                const data = await getEventById(id)
                if (data && data.event) {
                    setEvent(data.event)
                }
            } catch (err) {
                console.error("Failed to load event:", err)
            } finally {
                setLoading(false)
            }
        }
        loadEvent()
    }, [id])

    async function handleRSVP() {
        setRsvpLoading(true)
        setRsvpMessage("")
        setIsSuccessRsvp(false)

        try {
            const data = await createRSVP(id)
            if (data && data.rsvp) {
                setIsSuccessRsvp(true)
                setRsvpMessage("Your digital pass has been confirmed and added to your wallet!")
            } else if (data && data.message) {
                setIsSuccessRsvp(data.message.toLowerCase().includes("success") || data.message.toLowerCase().includes("going"))
                setRsvpMessage(data.message)
            } else {
                setRsvpMessage("Unable to complete RSVP. Please try again.")
            }
        } catch (e) {
            setRsvpMessage("Something went wrong while securing your pass.")
        } finally {
            setRsvpLoading(false)
        }
    }

    async function handleDeleteConfirm() {
        setDeleting(true)
        try {
            const data = await deleteEvent(id)
            if (data && data.message === "Event deleted successfully") {
                navigate("/my-events")
            } else {
                alert(data?.message || "Failed to delete event.")
                setDeleting(false)
                setShowDeleteModal(false)
            }
        } catch (e) {
            alert("Error deleting event.")
            setDeleting(false)
            setShowDeleteModal(false)
        }
    }

    function handleShare() {
        navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mx-auto mb-4" />
                <p className="text-[#94A3B8] font-mono text-xs">Loading event details...</p>
            </div>
        )
    }

    if (!event) {
        return (
            <div className="max-w-md mx-auto px-4 py-24 text-center">
                <AlertCircle className="w-10 h-10 text-[#6366F1] mx-auto mb-3" />
                <h2 className="text-2xl font-bold tracking-tight text-[#F4F7FF]">Event Not Found</h2>
                <p className="text-[#94A3B8] text-sm mt-2">
                    This event may have been cancelled or removed by the organizer.
                </p>
                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#2563EB] text-[#F4F7FF]"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return to Events</span>
                </Link>
            </div>
        )
    }

    const category = getEventCategory(event)
    const isOwner = isLoggedIn && (user?.id === event.organizer?._id || user?._id === event.organizer?._id)
    const dateObj = new Date(event.date)
    const isValidDate = !isNaN(dateObj.getTime())
    const day = isValidDate ? dateObj.getDate() : "—"
    const month = isValidDate ? dateObj.toLocaleString("default", { month: "short" }).toUpperCase() : "TBD"
    const year = isValidDate ? dateObj.getFullYear() : "2026"
    const fullDateStr = isValidDate
        ? dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
        : "Date TBD"
    const passCode = event._id ? event._id.slice(-8).toUpperCase() : "2026-CAMPUS"

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            {/* Top Navigation & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-400/16">
                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Events</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={handleShare}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0E1424] border border-slate-400/16 text-[#F4F7FF] hover:border-[#3B82F6] transition-colors cursor-pointer"
                    >
                        {copied ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Share2 className="w-3.5 h-3.5 text-[#3B82F6]" />}
                        <span>{copied ? "Link Copied" : "Share Pass"}</span>
                    </button>

                    {isOwner && (
                        <>
                            <Link
                                to={`/events/${event._id}/checkin`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8] hover:bg-[#38BDF8]/20 transition-colors"
                            >
                                <ScanLine className="w-3.5 h-3.5" />
                                <span>Check In</span>
                            </Link>
                            <Link
                                to={`/events/${event._id}/edit`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0E1424] border border-slate-400/16 text-[#F4F7FF] hover:border-[#3B82F6] transition-colors"
                            >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                            </Link>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0E1424] border border-slate-400/16 text-[#94A3B8] hover:text-rose-300 hover:border-rose-400/40 transition-colors cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Split Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                {/* Left Column: Event Details */}
                <div className="lg:col-span-7 space-y-8">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className={`inline-flex items-center px-3 py-1 rounded-md font-mono font-semibold uppercase tracking-wider ${category.badge}`}>
                                {category.label}
                            </span>
                            {event.capacity !== null && event.capacity !== undefined && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0E1424] border border-slate-400/16 font-mono text-[#94A3B8]">
                                    <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
                                    CAPACITY: {event.capacity}
                                </span>
                            )}
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FF] leading-tight">
                            {event.title}
                        </h1>

                        <div className="flex items-center gap-3 pt-1">
                            <div className="w-10 h-10 rounded-lg bg-[#2563EB] flex items-center justify-center font-bold text-[#F4F7FF] uppercase">
                                {event.organizer?.name?.[0] || "O"}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[#F4F7FF]">
                                    Hosted by {event.organizer?.name || "Campus Organizer"}
                                </p>
                                <p className="text-[11px] font-mono text-[#38BDF8] flex items-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED ORGANIZER
                                </p>
                            </div>
                        </div>
                    </div>

                    {event.banner?.url && (
                        <div className="rounded-xl overflow-hidden border border-slate-400/16 bg-[#0E1424]">
                            <img
                                src={event.banner.url}
                                alt={`${event.title} banner`}
                                className="w-full max-h-80 object-cover"
                            />
                        </div>
                    )}

                    {/* Info Strip */}
                    <div className="slate-panel grid grid-cols-1 sm:grid-cols-2 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-400/16">
                        <div className="p-5 flex items-start gap-3">
                            <div className="p-2.5 rounded-lg bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8] shrink-0">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="font-mono text-[11px] text-[#94A3B8] uppercase">Date &amp; Time</p>
                                <p className="text-sm font-semibold text-[#F4F7FF] mt-0.5">{fullDateStr}</p>
                            </div>
                        </div>

                        <div className="p-5 flex items-start gap-3">
                            <div className="p-2.5 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30 text-[#A5B4FC] shrink-0">
                                <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="font-mono text-[11px] text-[#94A3B8] uppercase">Venue Location</p>
                                <p className="text-sm font-semibold text-[#F4F7FF] mt-0.5">{event.location}</p>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2.5">
                        <h2 className="text-lg font-bold tracking-tight text-[#F4F7FF]">
                            About This Gathering
                        </h2>
                        <div className="slate-panel p-6 rounded-xl text-[#94A3B8] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                            {event.description}
                        </div>
                    </div>
                </div>

                {/* Right Column: Ticket RSVP Pass */}
                <div className="lg:col-span-5">
                    <div
                        onMouseMove={passTilt.onMouseMove}
                        onMouseLeave={passTilt.onMouseLeave}
                        style={passTilt.style}
                        className="ticket-stage ticket-sheen rounded-2xl bg-[#0E1424]/95 backdrop-blur-sm border border-[#38BDF8]/40 overflow-hidden"
                    >
                        <div className={`p-6 bg-gradient-to-br ${category.scrim} border-b border-slate-400/16`}>
                            <div className="flex items-center justify-between text-xs mb-2">
                                <span className="font-mono font-semibold uppercase tracking-wider text-[#38BDF8]">
                                    ACTIVE PASS VERIFIED
                                </span>
                                <span className="font-mono text-[#94A3B8]">
                                    PASS-{passCode}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold tracking-tight text-[#F4F7FF] line-clamp-2">
                                {event.title}
                            </h3>
                        </div>

                        <div className="p-6 space-y-3 text-xs">
                            <div className="flex justify-between items-center">
                                <span className="font-mono text-[#94A3B8]">EVENT DATE</span>
                                <span className="font-mono font-semibold text-[#F4F7FF]">{month} {day}, {year}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-mono text-[#94A3B8]">LOCATION</span>
                                <span className="font-medium text-[#F4F7FF] truncate max-w-[200px]">{event.location}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-mono text-[#94A3B8]">STATUS</span>
                                <span className="inline-flex items-center gap-1.5 font-mono text-[#38BDF8]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                                    Active Entry
                                </span>
                            </div>
                        </div>

                        {/* Notched Perforation */}
                        <div className="relative flex items-center">
                            <div className="w-4 h-7 rounded-r-full bg-[#070912] border-y border-r border-cyan-400/45 -ml-px" />
                            <div className="flex-1 border-t border-dashed border-cyan-400/25" />
                            <div className="w-4 h-7 rounded-l-full bg-[#070912] border-y border-l border-cyan-400/45 -mr-px" />
                        </div>

                        <div className="p-6 space-y-4">
                            {isLoggedIn ? (
                                <>
                                    <button
                                        onClick={handleRSVP}
                                        disabled={rsvpLoading}
                                        className={`w-full py-3.5 px-5 rounded-lg font-semibold text-sm transition-all disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer ${
                                            isSuccessRsvp
                                                ? "bg-[#06B6D4]/20 border border-cyan-400/50 text-[#38BDF8] shadow-[0_0_18px_rgba(6,182,212,0.2)]"
                                                : "bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] shadow-[0_0_20px_rgba(37,99,235,0.3)]"
                                        }`}
                                    >
                                        {rsvpLoading ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                                                <span>CLAIMING PASS…</span>
                                            </>
                                        ) : isSuccessRsvp ? (
                                            <>
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span>PASS CONFIRMED</span>
                                            </>
                                        ) : (
                                            <>
                                                <Ticket className="w-4 h-4" />
                                                <span>RSVP &amp; GET DIGITAL PASS</span>
                                            </>
                                        )}
                                    </button>

                                    {rsvpMessage && (
                                        <div
                                            role="status"
                                            className={`panel-swap-enter p-3.5 rounded-lg text-xs font-mono flex items-start gap-2.5 border ${
                                                isSuccessRsvp
                                                    ? "bg-[#38BDF8]/10 border-[#38BDF8]/40 text-[#38BDF8]"
                                                    : "bg-[#080C16] border-[#6366F1]/40 text-[#F4F7FF]"
                                            }`}
                                        >
                                            {isSuccessRsvp ? (
                                                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#38BDF8]" />
                                            ) : (
                                                <AlertCircle className="w-4 h-4 shrink-0 text-[#A5B4FC]" />
                                            )}
                                            <span>{rsvpMessage}</span>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center p-4 rounded-xl bg-[#080C16] border border-slate-400/16 space-y-3">
                                    <p className="text-xs text-[#94A3B8]">
                                        Sign in to reserve your spot and receive your QR pass.
                                    </p>
                                    <Link
                                        to="/login"
                                        state={{ from: { pathname: `/events/${id}` } }}
                                        className="inline-flex items-center justify-center w-full py-2.5 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors"
                                    >
                                        Sign In to RSVP
                                    </Link>
                                </div>
                            )}

                            <div className="pt-2 flex flex-col items-center opacity-75">
                                <div className="flex gap-1 h-7 items-center">
                                    {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3].map((w, i) => (
                                        <div
                                            key={i}
                                            className="bg-[#94A3B8] h-full rounded-sm"
                                            style={{ width: `${w * 2}px` }}
                                        />
                                    ))}
                                </div>
                                <span className="font-mono text-[10px] tracking-widest text-[#94A3B8] mt-1.5">
                                    EVENTHUB · PASS-{passCode}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div
                    className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070912]/85 backdrop-blur-md"
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !deleting) setShowDeleteModal(false)
                    }}
                >
                    <div
                        ref={deleteDialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-event-heading"
                        tabIndex={-1}
                        className="drawer-enter slate-panel max-w-md w-full p-6 rounded-xl space-y-4 outline-none"
                    >
                        <h3 id="delete-event-heading" className="text-lg font-bold tracking-tight text-[#F4F7FF]">Delete Event?</h3>
                        <p className="text-[#94A3B8] text-sm leading-relaxed">
                            Are you sure you want to delete <span className="text-[#F4F7FF] font-medium">"{event.title}"</span>? All attendee RSVPs and digital passes will be revoked permanently.
                        </p>
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                disabled={deleting}
                                className="py-2.5 px-4 rounded-lg font-medium text-sm bg-[#080C16] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                disabled={deleting}
                                className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-rose-600 hover:bg-rose-500 text-[#F4F7FF] transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {deleting ? "Deleting…" : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
