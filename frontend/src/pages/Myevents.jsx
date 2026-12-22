import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { RevealSection } from "../utils/motion"
import {
    Calendar,
    Plus,
    MapPin,
    Edit3,
    Trash2,
    ExternalLink,
    ShieldCheck
} from "lucide-react"
import { getMyEvents, deleteEvent } from "../api/axios"

export default function MyEvents() {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState(null)
    const [deleteModalEvent, setDeleteModalEvent] = useState(null)

    useEffect(() => {
        async function loadEvents() {
            try {
                const data = await getMyEvents()
                if (data && data.events) {
                    setEvents(data.events)
                }
            } catch (err) {
                console.error("Failed to load organizer events:", err)
            } finally {
                setLoading(false)
            }
        }
        loadEvents()
    }, [])

    async function handleDelete(eventId) {
        setDeletingId(eventId)
        try {
            const data = await deleteEvent(eventId)
            if (data && data.message === "Event deleted successfully") {
                setEvents((prev) => prev.filter((e) => e._id !== eventId))
                setDeleteModalEvent(null)
            } else {
                alert(data?.message || "Failed to delete event.")
            }
        } catch (e) {
            alert("Error deleting event.")
        } finally {
            setDeletingId(null)
        }
    }

    const totalCapacity = events.reduce((acc, curr) => acc + (curr.capacity || 0), 0)

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mx-auto mb-4" />
                <p className="text-[#94A3B8] font-mono text-xs">Loading organizer console...</p>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-400/16">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1424] border border-slate-400/16 text-[#38BDF8] text-xs font-mono mb-3">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>ORGANIZER COMMAND CONSOLE</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F4F7FF]">
                        My Events
                    </h1>
                    <p className="text-[#94A3B8] text-sm mt-1.5">
                        Manage your published campus gatherings, update schedules, and track capacity.
                    </p>
                </div>

                <Link
                    to="/events/create"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-xs bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors self-start md:self-auto shrink-0 cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Host New Event</span>
                </Link>
            </div>

            {/* Quick Metrics */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="slate-panel rounded-xl p-5">
                    <p className="font-mono text-xs text-[#94A3B8] uppercase">Total Hosted</p>
                    <p className="font-mono text-3xl font-bold text-[#F4F7FF] mt-1">{events.length}</p>
                </div>
                <div className="slate-panel rounded-xl p-5">
                    <p className="font-mono text-xs text-[#94A3B8] uppercase">Cumulative Capacity</p>
                    <p className="font-mono text-3xl font-bold text-[#3B82F6] mt-1">
                        {totalCapacity > 0 ? totalCapacity : "Open"}
                    </p>
                </div>
                <div className="slate-panel rounded-xl p-5">
                    <p className="font-mono text-xs text-[#94A3B8] uppercase">Console Status</p>
                    <p className="text-2xl font-bold text-[#38BDF8] mt-1 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                        Live
                    </p>
                </div>
            </div>

            {/* Event Management List */}
            <RevealSection className="mt-10">
                <h2 className="text-lg font-bold tracking-tight text-[#F4F7FF] mb-4">
                    Published Gatherings (<span className="font-mono">{events.length}</span>)
                </h2>

                {events.length === 0 ? (
                    <div className="slate-panel text-center py-14 rounded-xl p-8 max-w-md mx-auto">
                        <Calendar className="w-9 h-9 text-[#3B82F6] mx-auto mb-3" />
                        <h3 className="text-base font-bold text-[#F4F7FF]">No Events Published Yet</h3>
                        <p className="text-[#94A3B8] text-xs mt-1">
                            Ready to organize your first workshop, hackathon, or cultural fest?
                        </p>
                        <Link
                            to="/events/create"
                            className="inline-flex items-center gap-1.5 mt-5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-[#F4F7FF]"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Host Your First Event</span>
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {events.map((event) => {
                            const dateObj = new Date(event.date)
                            const dateStr = !isNaN(dateObj.getTime())
                                ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                : "Date TBD"

                            return (
                                <div
                                    key={event._id}
                                    className="slate-panel rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#3B82F6]/50 transition-colors"
                                >
                                    <div className="space-y-1.5 flex-1 min-w-0">
                                        <div className="flex items-center gap-3 text-xs font-mono">
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#93C5FD]">
                                                {dateStr}
                                            </span>
                                            {event.capacity && (
                                                <span className="text-[#94A3B8]">CAP {event.capacity}</span>
                                            )}
                                        </div>

                                        <Link
                                            to={`/events/${event._id}`}
                                            className="block truncate text-lg font-bold tracking-tight text-[#F4F7FF] hover:text-[#3B82F6] transition-colors"
                                        >
                                            {event.title}
                                        </Link>

                                        <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                                            <MapPin className="w-3.5 h-3.5 text-[#6366F1] shrink-0" />
                                            <span className="truncate">{event.location}</span>
                                        </div>
                                    </div>

                                    {/* Action Links */}
                                    <div className="flex items-center gap-2.5 text-xs shrink-0">
                                        <Link
                                            to={`/events/${event._id}`}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-400/16 bg-[#080C16] text-[#F4F7FF] hover:border-[#38BDF8] transition-colors"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>View</span>
                                        </Link>

                                        <Link
                                            to={`/events/${event._id}/edit`}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2563EB]/35 bg-[#2563EB]/15 text-[#93C5FD] hover:bg-[#2563EB]/25 transition-colors"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>Edit</span>
                                        </Link>

                                        <button
                                            onClick={() => setDeleteModalEvent(event)}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </RevealSection>

            {/* Delete Confirmation Modal */}
            {deleteModalEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080C16]/85 backdrop-blur-sm">
                    <div className="slate-panel max-w-md w-full p-6 rounded-xl space-y-4">
                        <h3 className="text-lg font-bold tracking-tight text-[#F4F7FF]">Delete Event?</h3>
                        <p className="text-[#94A3B8] text-sm leading-relaxed">
                            Are you sure you want to delete <span className="text-[#F4F7FF] font-medium">"{deleteModalEvent.title}"</span>? This will permanently cancel all associated student passes.
                        </p>
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                onClick={() => setDeleteModalEvent(null)}
                                disabled={deletingId === deleteModalEvent._id}
                                className="py-2.5 px-4 rounded-lg font-medium text-sm bg-[#080C16] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteModalEvent._id)}
                                disabled={deletingId === deleteModalEvent._id}
                                className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-rose-600 hover:bg-rose-500 text-[#F4F7FF] transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {deletingId === deleteModalEvent._id ? "Deleting…" : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
