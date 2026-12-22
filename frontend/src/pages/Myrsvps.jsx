import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { QRCodeSVG } from "qrcode.react"
import { getMyRSVPs, cancelRSVP } from "../api/axios"
import { RevealSection, usePointerTilt } from "../utils/motion"
import {
    Ticket,
    MapPin,
    ArrowRight,
    Compass,
    QrCode,
    X,
    Check
} from "lucide-react"

export default function MyRSVPs() {
    const [rsvps, setRsvps] = useState([])
    const [loading, setLoading] = useState(true)
    const [cancellingId, setCancellingId] = useState(null)
    const [cancelModalRsvp, setCancelModalRsvp] = useState(null)
    const [qrModalRsvp, setQrModalRsvp] = useState(null)
    const qrTilt = usePointerTilt(4)

    useEffect(() => {
        async function loadRSVPs() {
            try {
                const data = await getMyRSVPs()
                if (data && data.rsvps) {
                    setRsvps(data.rsvps)
                }
            } catch (err) {
                console.error("Failed to load user passes:", err)
            } finally {
                setLoading(false)
            }
        }
        loadRSVPs()
    }, [])

    async function handleCancelConfirm(eventId) {
        setCancellingId(eventId)
        try {
            const data = await cancelRSVP(eventId)
            if (data && data.rsvp) {
                setRsvps((prev) => prev.filter((r) => r.event?._id !== eventId))
                setCancelModalRsvp(null)
            } else {
                alert(data?.message || "Failed to cancel pass.")
            }
        } catch (err) {
            alert("Error cancelling pass.")
        } finally {
            setCancellingId(null)
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mx-auto mb-4" />
                <p className="text-[#94A3B8] font-mono text-xs">Opening digital pass wallet...</p>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-400/16">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1424] border border-slate-400/16 text-[#38BDF8] text-xs font-mono mb-3">
                        <Ticket className="w-3.5 h-3.5" />
                        <span>STUDENT PASS WALLET</span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FF]">
                        My Digital Passes
                    </h1>
                    <p className="text-[#94A3B8] text-sm sm:text-base mt-2">
                        Verified digital passes for your upcoming campus gatherings. Present your QR code at check-in.
                    </p>
                </div>

                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm bg-[#0E1424] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] transition-colors self-start md:self-auto shrink-0 cursor-pointer"
                >
                    <Compass className="w-4 h-4 text-[#38BDF8]" />
                    <span>Explore Events</span>
                </Link>
            </div>

            {/* Pass Count Ribbon */}
            <div className="flex items-center justify-between mt-6 text-xs text-[#94A3B8]">
                <span className="font-mono">
                    ACTIVE PASSES: {rsvps.length}
                </span>
            </div>

            {/* Pass Cards Grid */}
            <RevealSection className="mt-5">
                {rsvps.length === 0 ? (
                    <div className="slate-panel text-center py-16 rounded-xl p-8 max-w-lg mx-auto">
                        <Ticket className="w-9 h-9 text-[#38BDF8] mx-auto mb-3" />
                        <h3 className="text-lg font-bold tracking-tight text-[#F4F7FF]">Pass Wallet Is Empty</h3>
                        <p className="text-[#94A3B8] text-sm mt-1.5">
                            You haven't RSVP'd to any events yet. Browse the campus feed to claim your first pass!
                        </p>
                        <Link
                            to="/events"
                            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors"
                        >
                            <span>Browse Campus Events</span>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {rsvps.map((rsvp) => {
                            const event = rsvp.event
                            if (!event) return null

                            const dateObj = new Date(event.date)
                            const isValidDate = !isNaN(dateObj.getTime())
                            const day = isValidDate ? String(dateObj.getDate()).padStart(2, "0") : "--"
                            const month = isValidDate ? dateObj.toLocaleString("default", { month: "short" }).toUpperCase() : "TBD"
                            const weekday = isValidDate ? dateObj.toLocaleString("default", { weekday: "short" }).toUpperCase() : "DAY"
                            const passCode = rsvp._id?.slice(-6).toUpperCase()

                            return (
                                <article
                                    key={rsvp._id}
                                    className="ticket-stage ticket-sheen slate-card-interactive rounded-2xl flex flex-col justify-between overflow-hidden"
                                >
                                    {/* Ticket Body */}
                                    <div className="p-6 flex gap-5">
                                        {/* Date Stub */}
                                        <div className="w-24 shrink-0 border-r border-slate-400/16 pr-4 flex flex-col justify-center text-center font-mono">
                                            <span className="text-[10px] text-[#38BDF8] font-semibold">{weekday}</span>
                                            <span className="text-3xl font-extrabold text-[#F4F7FF] my-0.5">{day}</span>
                                            <span className="text-xs text-[#94A3B8]">{month}</span>
                                        </div>

                                        {/* Pass Details */}
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8] font-mono font-semibold text-[10px]">
                                                    <Check className="w-3 h-3" />
                                                    ACTIVE PASS VERIFIED
                                                </span>
                                                <span className="font-mono text-[#94A3B8]">
                                                    PASS-{passCode}
                                                </span>
                                            </div>

                                            <Link
                                                to={`/events/${event._id}`}
                                                className="block text-lg font-bold tracking-tight text-[#F4F7FF] hover:text-[#3B82F6] transition-colors truncate"
                                            >
                                                {event.title}
                                            </Link>

                                            <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                                                <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                                                <span className="truncate">{event.location}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Notched Perforation Divider */}
                                    <div className="relative flex items-center">
                                        <div className="w-3.5 h-6 rounded-r-full bg-[#070912] border-y border-r border-cyan-400/20 -ml-px" />
                                        <div className="flex-1 border-t border-dashed border-cyan-400/20" />
                                        <div className="w-3.5 h-6 rounded-l-full bg-[#070912] border-y border-l border-cyan-400/20 -mr-px" />
                                    </div>

                                    {/* Actions */}
                                    <div className="px-6 py-4 bg-[#070912]/65 flex items-center justify-between text-xs">
                                        <Link
                                            to={`/events/${event._id}`}
                                            className="inline-flex items-center gap-1 font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                                        >
                                            <span>Event Details</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>

                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => setQrModalRsvp(rsvp)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors cursor-pointer"
                                            >
                                                <QrCode className="w-3.5 h-3.5" />
                                                <span>Show QR</span>
                                            </button>

                                            <button
                                                onClick={() => setCancelModalRsvp(rsvp)}
                                                className="font-mono text-[#94A3B8] hover:text-rose-300 hover:underline cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </RevealSection>

            {/* QR Pass Modal */}
            {qrModalRsvp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080C16]/85 backdrop-blur-sm">
                    <div
                        onMouseMove={qrTilt.onMouseMove}
                        onMouseLeave={qrTilt.onMouseLeave}
                        style={qrTilt.style}
                        className="ticket-stage ticket-sheen relative max-w-sm w-full rounded-2xl bg-[#0E1424]/95 backdrop-blur-md border border-[#38BDF8]/40 overflow-hidden"
                    >
                        <button
                            onClick={() => setQrModalRsvp(null)}
                            className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-[#080C16] border border-slate-400/16 text-[#94A3B8] hover:text-[#F4F7FF] cursor-pointer"
                            aria-label="Close QR pass"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="p-6 space-y-2 border-b border-dashed border-slate-400/20">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8] text-[10px] font-mono font-semibold uppercase tracking-wider">
                                <Check className="w-3 h-3" />
                                ACTIVE PASS VERIFIED
                            </span>
                            <h3 className="text-xl font-bold tracking-tight text-[#F4F7FF] pr-8">
                                {qrModalRsvp.event?.title}
                            </h3>
                            <p className="text-[#94A3B8] text-xs">
                                Show this QR pass to the organizer at the door for entry.
                            </p>
                        </div>

                        <div className="p-6 text-center space-y-4">
                            <div className="relative bg-white p-4 rounded-xl inline-block overflow-hidden">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-[#38BDF8] animate-scanline pointer-events-none" />
                                <QRCodeSVG value={qrModalRsvp._id} size={200} />
                            </div>

                            <p className="font-mono text-xs text-[#38BDF8]">
                                PASS-{qrModalRsvp._id?.slice(-6).toUpperCase()}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            {cancelModalRsvp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080C16]/85 backdrop-blur-sm">
                    <div className="slate-panel max-w-md w-full p-6 rounded-xl space-y-4">
                        <h3 className="text-lg font-bold tracking-tight text-[#F4F7FF]">Cancel Pass?</h3>
                        <p className="text-[#94A3B8] text-sm leading-relaxed">
                            Are you sure you want to cancel your pass for <span className="text-[#F4F7FF] font-medium">"{cancelModalRsvp.event?.title}"</span>? Your reserved spot will be released to other attendees.
                        </p>
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                onClick={() => setCancelModalRsvp(null)}
                                disabled={cancellingId === cancelModalRsvp.event?._id}
                                className="py-2.5 px-4 rounded-lg font-medium text-sm bg-[#080C16] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] transition-colors cursor-pointer"
                            >
                                Keep Pass
                            </button>
                            <button
                                onClick={() => handleCancelConfirm(cancelModalRsvp.event?._id)}
                                disabled={cancellingId === cancelModalRsvp.event?._id}
                                className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-rose-600 hover:bg-rose-500 text-[#F4F7FF] transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {cancellingId === cancelModalRsvp.event?._id ? "Cancelling…" : "Yes, Cancel"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
