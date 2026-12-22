import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { RevealSection } from "../utils/motion"

import {
    Activity,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    CircleAlert,
    Clock3,
    MapPin,
    Plus,
    RefreshCw,
    Ticket,
    Users
} from "lucide-react"

import { getOrganizerDashboard } from "../api/axios"

export default function OrganizerDashboard() {

    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    async function loadDashboard() {
        setLoading(true)
        setError("")
        try {
            const data = await getOrganizerDashboard()
            if (data?.events && data?.summary) {
                setDashboard(data)
            } else {
                setError(data?.message || "Unable to load dashboard data.")
            }
        } catch {
            setError("Unable to connect to EventHub. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const summary = dashboard?.summary
    const events = dashboard?.events || []

    const attendanceRate = summary?.totalAttendees
        ? Math.round(
            (summary.totalCheckedIn / summary.totalAttendees) * 100
        )
        : 0

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-5 border-b border-slate-400/16 pb-6 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-400/16 bg-[#0E1424] px-3 py-1 font-mono text-xs text-[#38BDF8]">
                        <Activity className="h-3.5 w-3.5" />
                        <span>ORGANIZER WORKSPACE</span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F7FF] sm:text-4xl">
                        Dashboard
                    </h1>
                    <p className="mt-1.5 text-sm text-[#94A3B8]">
                        Monitor your events, registrations, and real-time door attendance.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <button
                        onClick={loadDashboard}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-400/16 bg-[#0E1424] px-4 py-2.5 text-xs font-medium text-[#F4F7FF] hover:border-[#3B82F6] transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>

                    <Link
                        to="/events/create"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#F4F7FF] transition-colors"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Create event
                    </Link>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mt-6 flex items-center gap-3 rounded-lg border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
                    <CircleAlert className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                    <button
                        onClick={loadDashboard}
                        className="ml-auto text-xs underline cursor-pointer"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Loading */}
            {loading && !dashboard ? (
                <div className="py-20 text-center">
                    <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mx-auto mb-4" />
                    <p className="font-mono text-xs text-[#94A3B8]">
                        Loading organizer analytics...
                    </p>
                </div>
            ) : dashboard && (
                <>
                    {/* KPI Strip */}
                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="slate-panel rounded-xl p-5 flex items-start justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase text-[#94A3B8]">Events hosted</p>
                                <p className="mt-2 font-mono text-3xl font-bold text-[#F4F7FF]">
                                    {summary.totalEvents}
                                </p>
                                <p className="mt-1 text-xs text-[#94A3B8]">All events created by you</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#3B82F6]">
                                <CalendarDays className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="slate-panel rounded-xl p-5 flex items-start justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase text-[#94A3B8]">Upcoming events</p>
                                <p className="mt-2 font-mono text-3xl font-bold text-[#F4F7FF]">
                                    {summary.upcomingEvents}
                                </p>
                                <p className="mt-1 text-xs text-[#94A3B8]">Scheduled from today</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30 text-[#A5B4FC]">
                                <Clock3 className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="slate-panel rounded-xl p-5 flex items-start justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase text-[#94A3B8]">Total registrations</p>
                                <p className="mt-2 font-mono text-3xl font-bold text-[#F4F7FF]">
                                    {summary.totalAttendees}
                                </p>
                                <p className="mt-1 text-xs text-[#94A3B8]">Active RSVPs across events</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#93C5FD]">
                                <Users className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="slate-panel rounded-xl p-5 flex items-start justify-between">
                            <div>
                                <p className="font-mono text-[11px] uppercase text-[#94A3B8]">Checked in</p>
                                <p className="mt-2 font-mono text-3xl font-bold text-[#38BDF8]">
                                    {summary.totalCheckedIn}
                                </p>
                                <p className="mt-1 text-xs text-[#38BDF8] font-mono">{attendanceRate}% turnout</p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8]">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    {/* Events Performance List */}
                    <RevealSection className="mt-10">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-[#F4F7FF]">
                                    Your events
                                </h2>
                                <p className="mt-0.5 text-xs text-[#94A3B8]">
                                    Registration and check-in performance by event
                                </p>
                            </div>

                            <Link
                                to="/my-events"
                                className="text-xs font-semibold text-[#38BDF8] hover:text-[#F4F7FF] transition-colors"
                            >
                                Manage all events
                                <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {events.length === 0 ? (
                            <div className="slate-panel rounded-xl px-6 py-14 text-center">
                                <Ticket className="mx-auto mb-3 h-9 w-9 text-[#3B82F6]" />
                                <h3 className="text-lg font-bold tracking-tight text-[#F4F7FF]">
                                    Your organizer desk is ready
                                </h3>
                                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#94A3B8]">
                                    Create your first event to start tracking registrations and attendee check-ins here.
                                </p>
                                <Link
                                    to="/events/create"
                                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-[#F4F7FF]"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Host an event
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {events.map(event => {
                                    const registered = event.attendeeCount || 0
                                    const checkedIn = event.checkedInCount || 0
                                    const capacity = event.capacity

                                    const fill = capacity
                                        ? Math.min((registered / capacity) * 100, 100)
                                        : 0

                                    const checkinFill = registered
                                        ? Math.min((checkedIn / registered) * 100, 100)
                                        : 0

                                    const eventDate = new Date(event.date)
                                    const isPast = eventDate <
                                        new Date(new Date().setHours(0, 0, 0, 0))

                                    return (
                                        <article
                                            key={event._id}
                                            className="slate-panel rounded-xl p-6 space-y-5"
                                        >
                                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                                <div className="min-w-0 flex-1 space-y-1.5">
                                                    <div className="flex items-center gap-2.5 text-xs">
                                                        <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase ${
                                                            isPast
                                                                ? "bg-white/10 text-[#94A3B8]"
                                                                : "bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8]"
                                                        }`}>
                                                            {isPast ? "Past event" : "Upcoming"}
                                                        </span>
                                                        <span className="font-mono text-[#94A3B8]">
                                                            {eventDate.toLocaleDateString("en-IN", {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric"
                                                            })}
                                                        </span>
                                                    </div>

                                                    <Link
                                                        to={`/events/${event._id}`}
                                                        className="block truncate text-lg font-bold tracking-tight text-[#F4F7FF] hover:text-[#3B82F6] transition-colors"
                                                    >
                                                        {event.title}
                                                    </Link>

                                                    <p className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                                                        <MapPin className="h-3.5 w-3.5 text-[#6366F1] shrink-0" />
                                                        <span className="truncate">{event.location}</span>
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 sm:min-w-60">
                                                    <div className="rounded-lg bg-[#080C16] border border-slate-400/16 p-3">
                                                        <p className="font-mono text-[10px] uppercase text-[#94A3B8]">Registered</p>
                                                        <p className="mt-1 font-mono text-2xl font-bold text-[#F4F7FF]">{registered}</p>
                                                    </div>
                                                    <div className="rounded-lg bg-[#080C16] border border-slate-400/16 p-3">
                                                        <p className="font-mono text-[10px] uppercase text-[#94A3B8]">Checked in</p>
                                                        <p className="mt-1 font-mono text-2xl font-bold text-[#38BDF8]">{checkedIn}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2 text-xs">
                                                <div>
                                                    <div className="mb-1.5 flex justify-between">
                                                        <span className="text-[#94A3B8]">Registration progress</span>
                                                        <span className="font-mono text-[#F4F7FF]">
                                                            {capacity == null ? `${registered} registered` : `${registered}/${capacity}`}
                                                        </span>
                                                    </div>
                                                    <div className="h-2 bg-[#080C16] rounded-full overflow-hidden border border-slate-400/16">
                                                        <div
                                                            className="h-full bg-[#2563EB] transition-all duration-300"
                                                            style={{ width: `${fill}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="mb-1.5 flex justify-between">
                                                        <span className="text-[#94A3B8]">Check-in progress</span>
                                                        <span className="font-mono text-[#38BDF8]">
                                                            {Math.round(checkinFill)}%
                                                        </span>
                                                    </div>
                                                    <div className="h-2 bg-[#080C16] rounded-full overflow-hidden border border-slate-400/16">
                                                        <div
                                                            className="h-full bg-[#38BDF8] transition-all duration-300"
                                                            style={{ width: `${checkinFill}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2.5 border-t border-slate-400/16 pt-4 text-xs">
                                                <Link
                                                    to={`/events/${event._id}`}
                                                    className="px-3.5 py-2 rounded-lg border border-slate-400/16 bg-[#080C16] font-medium text-[#F4F7FF] hover:border-[#3B82F6] transition-colors"
                                                >
                                                    View event
                                                </Link>

                                                <Link
                                                    to={`/events/${event._id}/edit`}
                                                    className="px-3.5 py-2 rounded-lg border border-slate-400/16 bg-[#080C16] font-medium text-[#F4F7FF] hover:border-[#6366F1] transition-colors"
                                                >
                                                    Edit event
                                                </Link>

                                                <Link
                                                    to={`/events/${event._id}/checkin`}
                                                    className="px-3.5 py-2 rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/12 font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20 transition-colors"
                                                >
                                                    Manage check-in
                                                </Link>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        )}
                    </RevealSection>
                </>
            )}
        </div>
    )
}
