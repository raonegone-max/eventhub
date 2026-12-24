import { Link } from "react-router-dom"
import { ArrowRight, Users } from "lucide-react"
import { getEventCategory } from "../utils/eventTheme"

export default function TicketCard({
    event,
    compact = false,
    onSelect
}) {
    if (!event) return null

    const category = getEventCategory(event)
    const dateObj = new Date(event.date)
    const isValidDate = !isNaN(dateObj.getTime())

    const dateLabel = isValidDate
        ? dateObj.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
        : "Date TBD"

    const bannerUrl =
        event.banner?.url ||
        event.bannerUrl ||
        ""

    const eventId = event._id || event.id
    const isPreviewMock = eventId === "preview-id"
    const countValue = event.attendeeCount ?? event.capacity

    function handleCardClick(e) {
        if (isPreviewMock) {
            e.preventDefault()
            return
        }
        if (onSelect && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            e.preventDefault()
            onSelect(event)
        }
    }

    return (
        <Link
            to={isPreviewMock ? "#" : `/events/${eventId}`}
            onClick={handleCardClick}
            className="slate-card-interactive group rounded-xl p-4 flex flex-col justify-between gap-3.5 text-left"
        >
            <div className="flex items-start gap-3.5">
                {/* Left Photo Thumbnail */}
                <div className="w-24 h-20 rounded-lg overflow-hidden border border-cyan-400/20 bg-[#070912] shrink-0 relative">
                    {bannerUrl ? (
                        <img
                            src={bannerUrl}
                            alt={`${event.title} thumbnail`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${category.scrim} relative flex items-center justify-center p-2`}>
                            <svg className="w-full h-full opacity-45" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                                <rect x="14" y="24" width="92" height="72" rx="6" stroke="#38BDF8" strokeWidth="1.5" />
                                <path d="M14 78L42 52L64 70L84 48L106 72" stroke="#3B82F6" strokeWidth="2" />
                                <circle cx="38" cy="40" r="5" fill="#38BDF8" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Right Event Summary */}
                <div className="min-w-0 flex-1 space-y-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider ${category.badge}`}>
                        {category.label}
                    </span>

                    <h3 className="text-base font-bold tracking-tight text-[#F4F7FF] group-hover:text-[#38BDF8] transition-colors line-clamp-1">
                        {event.title}
                    </h3>

                    <p className="text-xs text-[#94A3B8] truncate">
                        <span className="font-mono text-[#CBD5E1]">{dateLabel}</span> · {event.location}
                    </p>

                    {!compact && event.description && (
                        <p className="text-xs text-[#94A3B8]/80 line-clamp-1 pt-0.5">
                            {event.description}
                        </p>
                    )}
                </div>
            </div>

            {/* Footer: Attendee Count + Compact Get Pass Button */}
            <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-[#94A3B8]">
                    <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {countValue !== null && countValue !== undefined
                        ? `${countValue} Attendees`
                        : "Open Entry"}
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-[#1E3A8A]/70 group-hover:bg-[#2563EB] border border-[#3B82F6]/50 text-[#F4F7FF] shadow-[0_0_14px_rgba(37,99,235,0.22)] transition-all">
                    <span>Get Pass</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
            </div>
        </Link>
    )
}
