
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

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

function MetricCard({
    label,
    value,
    detail,
    icon: Icon,
    accent = "amber"
}) {
    const accents = {
        amber: "text-amber-300 bg-amber-400/10 border-amber-400/20",
        blue: "text-blue-300 bg-blue-400/10 border-blue-400/20",
        emerald: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
        violet: "text-violet-300 bg-violet-400/10 border-violet-400/20"
    }

    return (
        <div className="rounded-2xl border border-white/10 bg-[#0c101a]/85 p-5 sm:p-6">

            <div className="flex items-start justify-between gap-3">

                <div>

                    <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        {label}
                    </p>

                    <p className="mt-2 text-3xl font-extrabold text-white">
                        {value}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {detail}
                    </p>

                </div>

                <div className={`rounded-xl border p-3 ${accents[accent]}`}>
                    <Icon className="h-5 w-5" />
                </div>

            </div>

        </div>
    )
}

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

        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 md:py-14">

            {/* Header */}

            <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end">

                <div>

                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-mono text-emerald-300">

                        <Activity className="h-3.5 w-3.5" />

                        ORGANIZER WORKSPACE

                    </div>

                    <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-sm text-slate-400 sm:text-base">
                        Monitor your events, registrations, and on-the-day attendance.
                    </p>

                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        onClick={loadDashboard}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>

                    <Link
                        to="/events/create"
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                    >
                        <Plus className="h-4 w-4" />
                        Create event
                    </Link>

                </div>

            </div>

            {/* Error */}

            {error && (

                <div className="mt-6 flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">

                    <CircleAlert className="h-5 w-5 shrink-0" />

                    {error}

                    <button
                        onClick={loadDashboard}
                        className="ml-auto underline"
                    >
                        Retry
                    </button>

                </div>

            )}

            {/* Loading */}

            {loading && !dashboard ? (

                <div className="py-24 text-center">

                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />

                    <p className="font-mono text-sm text-slate-400">
                        Loading organizer analytics...
                    </p>

                </div>

            ) : dashboard && (

                <>

                    {/* Statistics */}

                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <MetricCard
                            label="Events hosted"
                            value={summary.totalEvents}
                            detail="All events created by you"
                            icon={CalendarDays}
                        />

                        <MetricCard
                            label="Upcoming events"
                            value={summary.upcomingEvents}
                            detail="Scheduled from today onward"
                            icon={Clock3}
                            accent="blue"
                        />

                        <MetricCard
                            label="Total registrations"
                            value={summary.totalAttendees}
                            detail="Active RSVPs across your events"
                            icon={Users}
                            accent="violet"
                        />

                        <MetricCard
                            label="Checked in"
                            value={summary.totalCheckedIn}
                            detail={`${attendanceRate}% of registered attendees`}
                            icon={CheckCircle2}
                            accent="emerald"
                        />

                    </div>

                    {/* Events */}

                    <section className="mt-10">

                        <div className="mb-4 flex items-center justify-between gap-3">

                            <div>

                                <h2 className="text-xl font-bold text-white">
                                    Your events
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Registration and check-in performance by event
                                </p>

                            </div>

                            <Link
                                to="/my-events"
                                className="text-sm font-semibold text-amber-300 hover:text-amber-200"
                            >
                                Manage all events

                                <ArrowUpRight className="ml-1 inline h-4 w-4" />

                            </Link>

                        </div>

                        {events.length === 0 ? (

                            <div className="rounded-3xl border border-dashed border-white/15 bg-[#0c101a]/60 px-6 py-16 text-center">

                                <Ticket className="mx-auto mb-3 h-10 w-10 text-slate-500" />

                                <h3 className="text-lg font-bold text-white">
                                    Your organizer dashboard is ready
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                                    Create your first event to start tracking registrations and attendee check-ins here.
                                </p>

                                <Link
                                    to="/events/create"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950"
                                >
                                    <Plus className="h-4 w-4" />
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
                                            className="rounded-2xl border border-white/10 bg-[#0c101a]/85 p-5 sm:p-6"
                                        >

                                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

                                                <div className="min-w-0 flex-1">

                                                    <div className="mb-2 flex flex-wrap items-center gap-2">

                                                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-mono uppercase ${
                                                            isPast
                                                                ? "bg-slate-700/50 text-slate-400"
                                                                : "bg-emerald-400/10 text-emerald-300"
                                                        }`}>
                                                            {isPast ? "Past event" : "Upcoming"}
                                                        </span>

                                                        <span className="text-xs text-slate-500">
                                                            {eventDate.toLocaleDateString("en-IN", {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric"
                                                            })}
                                                        </span>

                                                    </div>

                                                    <Link
                                                        to={`/events/${event._id}`}
                                                        className="break-words text-lg font-bold text-white hover:text-amber-300"
                                                    >
                                                        {event.title}
                                                    </Link>

                                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                                        <MapPin className="h-3.5 w-3.5" />
                                                        {event.location}
                                                    </p>

                                                </div>

                                                <div className="grid grid-cols-2 gap-3 sm:min-w-64">

                                                    <div className="rounded-xl bg-white/[0.035] p-3">

                                                        <p className="text-[10px] font-mono uppercase text-slate-500">
                                                            Registered
                                                        </p>

                                                        <p className="mt-1 text-2xl font-bold text-white">
                                                            {registered}
                                                        </p>

                                                    </div>

                                                    <div className="rounded-xl bg-white/[0.035] p-3">

                                                        <p className="text-[10px] font-mono uppercase text-slate-500">
                                                            Checked in
                                                        </p>

                                                        <p className="mt-1 text-2xl font-bold text-emerald-300">
                                                            {checkedIn}
                                                        </p>

                                                    </div>

                                                </div>

                                            </div>

                                            {/* Registration Progress */}

                                            <div className="mt-5 grid gap-4 sm:grid-cols-2">

                                                <div>

                                                    <div className="mb-2 flex justify-between text-xs">

                                                        <span className="text-slate-400">
                                                            Registration progress
                                                        </span>

                                                        <span className="font-semibold text-white">
                                                            {capacity == null
                                                                ? `${registered} registered`
                                                                : `${registered}/${capacity}`
                                                            }
                                                        </span>

                                                    </div>

                                                    <div className="h-2 overflow-hidden rounded-full bg-white/10">

                                                        <div
                                                            className="h-full rounded-full bg-amber-400 transition-all"
                                                            style={{
                                                                width: `${fill}%`
                                                            }}
                                                        />

                                                    </div>

                                                </div>

                                                {/* Check-in Progress */}

                                                <div>

                                                    <div className="mb-2 flex justify-between text-xs">

                                                        <span className="text-slate-400">
                                                            Check-in progress
                                                        </span>

                                                        <span className="font-semibold text-emerald-300">
                                                            {checkinFill}%
                                                        </span>

                                                    </div>

                                                    <div className="h-2 overflow-hidden rounded-full bg-white/10">

                                                        <div
                                                            className="h-full rounded-full bg-emerald-400 transition-all"
                                                            style={{
                                                                width: `${checkinFill}%`
                                                            }}
                                                        />

                                                    </div>

                                                </div>

                                            </div>

                                            {/* Actions */}

                                            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">

                                                <Link
                                                    to={`/events/${event._id}`}
                                                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                                                >
                                                    View event
                                                </Link>

                                                <Link
                                                    to={`/events/${event._id}/edit`}
                                                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                                                >
                                                    Edit event
                                                </Link>

                                                <Link
                                                    to={`/events/${event._id}/checkin`}
                                                    className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20"
                                                >
                                                    Manage check-in
                                                </Link>

                                            </div>

                                        </article>

                                    )

                                })}

                            </div>

                        )}

                    </section>

                </>

            )}

        </div>

    )
}
