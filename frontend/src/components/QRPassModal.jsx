import { useRef } from "react"
import { X, Calendar, MapPin, Printer, Check } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { getEventCategory, downloadCalendarEvent } from "../utils/eventTheme"
import { usePointerTilt, useDialogAccessibility } from "../utils/motion"

export default function QRPassModal({ rsvp, event, user, onClose }) {
    const tilt = usePointerTilt(4)
    const modalRef = useRef(null)

    useDialogAccessibility(Boolean(rsvp || event), onClose, modalRef)

    if (!rsvp && !event) return null

    const targetEvent = event || rsvp?.event
    if (!targetEvent) return null

    const category = getEventCategory(targetEvent)
    const dateObj = new Date(targetEvent.date)
    const isValidDate = !isNaN(dateObj.getTime())
    const fullDate = isValidDate
        ? dateObj.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
        : "Date TBA"
    const timeStr = isValidDate
        ? dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "10:00 AM"

    const passId = (rsvp?._id || targetEvent._id || "EH2026").slice(-8).toUpperCase()
    const attendeeName = user?.name || rsvp?.user?.name || "Campus Attendee"

    function handlePrint() {
        window.print()
    }

    return (
        <div
            className="backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070912]/85 backdrop-blur-md"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose()
            }}
        >
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-label="Digital event pass"
                tabIndex={-1}
                onMouseMove={tilt.onMouseMove}
                onMouseLeave={tilt.onMouseLeave}
                style={tilt.style}
                className="drawer-enter ticket-stage ticket-sheen relative w-full max-w-md bg-gradient-to-br from-[#0F1B33]/92 via-[#0E1424]/92 to-[#070912]/95 backdrop-blur-xl border border-cyan-400/45 shadow-[0_0_38px_rgba(6,182,212,0.22)] rounded-2xl overflow-hidden text-[#F4F7FF] outline-none"
            >

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-[#070912]/90 hover:bg-[#1E293B] border border-cyan-400/20 text-[#94A3B8] hover:text-[#F4F7FF] transition-colors cursor-pointer"
                    aria-label="Close pass modal"
                >
                    <X className="w-4 h-4" />
                </button>

                {/* Header */}
                <div className={`px-6 pt-6 pb-5 bg-gradient-to-br ${category.scrim} border-b border-slate-400/16`}>
                    <div className="flex items-center gap-2 pr-8 mb-2.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8] text-[10px] font-mono font-semibold uppercase tracking-wider">
                            <Check className="w-3 h-3" />
                            ACTIVE PASS VERIFIED
                        </span>
                        <span className="font-mono text-xs text-[#94A3B8]">
                            #{passId}
                        </span>
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-[#F4F7FF] line-clamp-1 pr-6">
                        {targetEvent.title}
                    </h2>
                    <p className="text-xs text-[#94A3B8] mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                        <span className="truncate">{targetEvent.location}</span>
                    </p>
                </div>

                {/* Metadata */}
                <div className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#070912]/80 border border-cyan-400/20 text-xs">
                        <div>
                            <span className="font-mono text-[10px] text-[#94A3B8] uppercase">Attendee</span>
                            <p className="font-semibold text-[#F4F7FF] mt-0.5 truncate">{attendeeName}</p>
                        </div>
                        <div>
                            <span className="font-mono text-[10px] text-[#94A3B8] uppercase">Pass ID</span>
                            <p className="font-mono font-semibold text-[#38BDF8] mt-0.5">#{passId}</p>
                        </div>
                        <div className="col-span-2 pt-2 border-t border-slate-400/16">
                            <span className="font-mono text-[10px] text-[#94A3B8] uppercase">Schedule</span>
                            <p className="font-mono text-[#F4F7FF] mt-0.5">{fullDate} · {timeStr}</p>
                        </div>
                    </div>

                    {/* Dashed Perforation Divider */}
                    <div className="relative border-t border-dashed border-slate-400/20 pt-5">
                        <div className="flex flex-col items-center justify-center p-5 rounded-xl bg-white text-[#080C16]">
                            <QRCodeSVG value={rsvp?._id || targetEvent._id || passId} size={156} />
                            <span className="mt-3 font-mono text-[11px] font-bold tracking-widest text-[#080C16]">
                                PASS-{passId}
                            </span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => downloadCalendarEvent(targetEvent)}
                            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-medium border border-cyan-400/20 bg-[#070912]/85 text-[#F4F7FF] hover:border-cyan-400/50 transition-colors cursor-pointer"
                        >
                            <Calendar className="w-3.5 h-3.5 text-[#38BDF8]" />
                            <span>Add to Cal (.ics)</span>
                        </button>

                        <button
                            onClick={handlePrint}
                            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors cursor-pointer"
                        >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print Pass</span>
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3 bg-[#070912]/90 border-t border-cyan-400/15 text-center">
                    <span className="font-mono text-[10px] text-[#94A3B8] tracking-wider">
                        EVENTHUB DIGITAL PASS · NON-TRANSFERABLE
                    </span>
                </div>
            </div>
        </div>
    )
}
