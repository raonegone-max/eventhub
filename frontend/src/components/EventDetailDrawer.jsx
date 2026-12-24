import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
    X,
    Calendar,
    MapPin,
    Users,
    Ticket,
    CheckCircle2,
    AlertCircle,
    ArrowUpRight,
    Loader2,
    ShieldCheck
} from "lucide-react"
import { createRSVP } from "../api/axios"
import { useAuth } from "../api/AuthContext"
import { getEventCategory } from "../utils/eventTheme"
import { useDialogAccessibility } from "../utils/motion"

export default function EventDetailDrawer({ event, onClose }) {
    const { isLoggedIn } = useAuth()
    const drawerRef = useRef(null)

    const [rsvpState, setRsvpState] = useState("idle") // idle | pending | approved | message
    const [rsvpMessage, setRsvpMessage] = useState("")

    useDialogAccessibility(Boolean(event), onClose, drawerRef)

    useEffect(() => {
        setRsvpState("idle")
        setRsvpMessage("")
    }, [event?._id, event?.id])

    if (!event) return null

    const eventId = event._id || event.id
    const category = getEventCategory(event)
    const bannerUrl = event.banner?.url || event.bannerUrl || ""
    const dateObj = new Date(event.date)
    const isValidDate = !isNaN(dateObj.getTime())

    const dateLabel = isValidDate
        ? dateObj.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric"
          })
        : "Date TBD"
    const timeLabel = isValidDate
        ? dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "Time TBA"

    async function handleQuickRSVP() {
        if (!eventId || rsvpState === "pending") return
        setRsvpState("pending")
        setRsvpMessage("")

        try {
            const data = await createRSVP(eventId)
            if (data && data.rsvp) {
                setRsvpState("approved")
                setRsvpMessage("Digital pass confirmed and added to My Passes.")
            } else if (data && data.message) {
                const ok =
                    data.message.toLowerCase().includes("success") ||
                    data.message.toLowerCase().includes("going")
                setRsvpState(ok ? "approved" : "message")
                setRsvpMessage(data.message)
            } else {
                setRsvpState("message")
                setRsvpMessage("Unable to complete RSVP. Please try again.")
            }
        } catch {
            setRsvpState("message")
            setRsvpMessage("Something went wrong while reserving your pass.")
        }
    }

    return (
        <div
            className="backdrop-enter fixed inset-0 z-50 flex items-center justify-end sm:p-4 bg-[#070912]/80 backdrop-blur-md"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose()
            }}
        >
            <section
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="drawer-event-title"
                tabIndex={-1}
                className="drawer-enter relative w-full sm:max-w-lg h-full sm:h-auto sm:max-h-[90vh] flex flex-col sm:rounded-2xl bg-gradient-to-br from-[#0F1B33]/96 via-[#0E1424]/96 to-[#070912]/98 border border-cyan-400/35 shadow-[0_0_48px_rgba(6,182,212,0.2)] overflow-hidden outline-none"
            >
                {/* Header artwork / banner */}
                <div className="relative h-44 sm:h-48 shrink-0 border-b border-cyan-400/20 overflow-hidden bg-[#070912]">
                    {bannerUrl ? (
                        <img
                            src={bannerUrl}
                            alt={`${event.title} banner`}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${category.scrim}`} />
                    )}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#070912] via-[#070912]/45 to-transparent"
                    />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close event drawer"
                        className="absolute top-3.5 right-3.5 p-2 rounded-lg bg-[#070912]/85 hover:bg-[#1E293B] border border-cyan-400/25 text-[#CBD5E1] hover:text-[#F4F7FF] transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-4 left-5 right-5 space-y-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider ${category.badge}`}>
                            {category.label}
                        </span>
                        <h2
                            id="drawer-event-title"
                            className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F7FF] leading-tight line-clamp-2"
                        >
                            {event.title}
                        </h2>
                    </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#070912]/75 border border-cyan-400/15 p-3.5 space-y-1">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
                                <Calendar className="w-3.5 h-3.5" />
                                Schedule
                            </span>
                            <p className="font-mono text-xs font-semibold text-[#F4F7FF]">
                                {dateLabel}
                            </p>
                            <p className="font-mono text-[11px] text-[#94A3B8]">
                                {timeLabel}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[#070912]/75 border border-cyan-400/15 p-3.5 space-y-1">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
                                <MapPin className="w-3.5 h-3.5" />
                                Venue
                            </span>
                            <p className="text-xs font-semibold text-[#F4F7FF] truncate">
                                {event.location || "Campus Venue"}
                            </p>
                            <p className="font-mono text-[11px] text-[#94A3B8] inline-flex items-center gap-1.5">
                                <Users className="w-3 h-3" />
                                {event.attendeeCount ?? event.capacity ?? "Open"} Attendees
                            </p>
                        </div>
                    </div>

                    {event.organizer?.name && (
                        <div className="flex items-center gap-2.5 rounded-xl bg-[#070912]/60 border border-slate-400/15 px-3.5 py-2.5 text-xs">
                            <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
                            <span className="text-[#94A3B8]">
                                Hosted by <strong className="text-[#F4F7FF]">{event.organizer.name}</strong>
                            </span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                            Overview
                        </h3>
                        <p className="text-sm text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                            {event.description || "Join campus peers for an interactive session, verified pass entry, and live door check-in."}
                        </p>
                    </div>

                    {/* Stateful RSVP Feedback */}
                    {rsvpMessage && (
                        <div
                            role="status"
                            className={`panel-swap-enter rounded-xl border p-3.5 text-xs font-mono flex items-start gap-2.5 ${
                                rsvpState === "approved"
                                    ? "bg-[#06B6D4]/12 border-cyan-400/45 text-[#38BDF8]"
                                    : "bg-[#070912]/80 border-indigo-400/35 text-[#E2E8F0]"
                            }`}
                        >
                            {rsvpState === "approved" ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#38BDF8]" />
                            ) : (
                                <AlertCircle className="w-4 h-4 shrink-0 text-[#A5B4FC]" />
                            )}
                            <div className="space-y-1">
                                <p>{rsvpMessage}</p>
                                {rsvpState === "approved" && (
                                    <Link
                                        to="/my-rsvps"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1 underline text-[#BAE6FD] hover:text-white"
                                    >
                                        Open My Digital Passes
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Drawer Footer Controls */}
                <div className="shrink-0 p-4 sm:p-5 bg-[#070912]/90 border-t border-cyan-400/20 flex flex-wrap items-center gap-3">
                    {isLoggedIn ? (
                        <button
                            type="button"
                            onClick={handleQuickRSVP}
                            disabled={rsvpState === "pending" || rsvpState === "approved"}
                            className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-default ${
                                rsvpState === "approved"
                                    ? "bg-[#06B6D4]/20 border border-cyan-400/50 text-[#38BDF8] shadow-[0_0_18px_rgba(6,182,212,0.22)]"
                                    : "bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] shadow-[0_0_20px_rgba(37,99,235,0.35)] disabled:opacity-70"
                            }`}
                        >
                            {rsvpState === "pending" ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                                    <span>Issuing Pass…</span>
                                </>
                            ) : rsvpState === "approved" ? (
                                <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>Pass Verified</span>
                                </>
                            ) : (
                                <>
                                    <Ticket className="w-4 h-4" />
                                    <span>RSVP &amp; Get Digital Pass</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            state={{ from: { pathname: `/events/${eventId}` } }}
                            onClick={onClose}
                            className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all"
                        >
                            <Ticket className="w-4 h-4" />
                            <span>Sign In to RSVP</span>
                        </Link>
                    )}

                    <Link
                        to={`/events/${eventId}`}
                        onClick={onClose}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-medium border border-cyan-400/20 bg-[#0E1424]/80 text-[#CBD5E1] hover:text-[#F4F7FF] hover:border-cyan-400/50 transition-colors"
                    >
                        <span>Full Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </section>
        </div>
    )
}
