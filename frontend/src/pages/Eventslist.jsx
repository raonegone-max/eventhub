import { useState, useEffect, useMemo, useRef } from "react"
import { useSearchParams, Link } from "react-router-dom"
import { getEvents } from "../api/axios"
import { useAuth } from "../api/AuthContext"
import TicketCard from "../components/TicketCard"
import EventDetailDrawer from "../components/EventDetailDrawer"
import { EVENT_CATEGORIES, getEventCategory } from "../utils/eventTheme"
import { RevealSection, useSharedIndicator } from "../utils/motion"
import {
    Search,
    Plus,
    X,
    SlidersHorizontal,
    Compass
} from "lucide-react"

export default function EventsList() {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchParams, setSearchParams] = useSearchParams()
    const { isOrganizer } = useAuth()

    const initialSearch = searchParams.get("search") || ""
    const [searchTerm, setSearchTerm] = useState(initialSearch)
    const [selectedTab, setSelectedTab] = useState("all") // all, upcoming, today
    const [selectedCategory, setSelectedCategory] = useState("all")
    const [sortBy, setSortBy] = useState("soonest") // soonest, latest, title
    const [selectedEvent, setSelectedEvent] = useState(null)

    const catBarRef = useRef(null)
    const tabBarRef = useRef(null)
    const catIndicator = useSharedIndicator(selectedCategory, catBarRef)
    const tabIndicator = useSharedIndicator(selectedTab, tabBarRef)

    useEffect(() => {
        async function loadEvents() {
            try {
                const data = await getEvents()
                if (data && data.events) {
                    setEvents(data.events)
                }
            } catch (err) {
                console.error("Failed to load events:", err)
            } finally {
                setLoading(false)
            }
        }
        loadEvents()
    }, [])

    // Filter and Sort Logic
    const filteredEvents = useMemo(() => {
        return events
            .filter((event) => {
                const query = searchTerm.toLowerCase().trim()
                const matchesSearch =
                    !query ||
                    event.title?.toLowerCase().includes(query) ||
                    event.location?.toLowerCase().includes(query) ||
                    event.description?.toLowerCase().includes(query) ||
                    event.organizer?.name?.toLowerCase().includes(query)

                if (!matchesSearch) return false

                if (selectedCategory !== "all") {
                    const cat = getEventCategory(event)
                    if (cat.id !== selectedCategory) return false
                }

                if (selectedTab === "upcoming") {
                    const eventDate = new Date(event.date)
                    const now = new Date()
                    return eventDate >= now
                }

                if (selectedTab === "today") {
                    const eventDate = new Date(event.date)
                    const now = new Date()
                    return (
                        eventDate.getDate() === now.getDate() &&
                        eventDate.getMonth() === now.getMonth() &&
                        eventDate.getFullYear() === now.getFullYear()
                    )
                }

                return true
            })
            .sort((a, b) => {
                if (sortBy === "soonest") {
                    return new Date(a.date) - new Date(b.date)
                }
                if (sortBy === "latest") {
                    return new Date(b.date) - new Date(a.date)
                }
                if (sortBy === "title") {
                    return (a.title || "").localeCompare(b.title || "")
                }
                return 0
            })
    }, [events, searchTerm, selectedTab, selectedCategory, sortBy])

    function handleSearchChange(e) {
        const val = e.target.value
        setSearchTerm(val)
        if (val) {
            setSearchParams({ search: val })
        } else {
            setSearchParams({})
        }
    }

    function clearSearch() {
        setSearchTerm("")
        setSearchParams({})
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-400/16">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1424] border border-slate-400/16 text-[#38BDF8] text-xs font-mono mb-3">
                        <Compass className="w-3.5 h-3.5" />
                        <span>CAMPUS EVENT FEED</span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F4F7FF]">
                        Explore Events
                    </h1>
                    <p className="text-[#94A3B8] text-sm sm:text-base mt-2">
                        Browse, filter, and claim your digital ticket passes across campus.
                    </p>
                </div>

                {isOrganizer && (
                    <Link
                        to="/events/create"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors self-start md:self-auto shrink-0 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Host New Event</span>
                    </Link>
                )}
            </div>

            {/* Category Filter Pills with Shared FLIP Indicator */}
            <div ref={catBarRef} className="relative mt-6 flex flex-wrap items-center gap-2">
                <span
                    aria-hidden="true"
                    style={catIndicator.style}
                    className="shared-pill-indicator pointer-events-none absolute top-0 left-0 rounded-md bg-[#2563EB] shadow-[0_0_16px_rgba(37,99,235,0.35)]"
                />
                {EVENT_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id
                    return (
                        <button
                            key={cat.id}
                            ref={catIndicator.setItemRef(cat.id)}
                            type="button"
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`relative z-10 px-3 py-1.5 rounded-md font-mono text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                                active
                                    ? "text-[#F4F7FF] border-transparent"
                                    : "bg-[#0E1424]/75 text-[#94A3B8] hover:text-[#F4F7FF] border-cyan-400/15 hover:border-cyan-400/40"
                            }`}
                        >
                            {cat.label}
                        </button>
                    )
                })}
            </div>

            {/* Filter & Search Bar */}
            <div className="mt-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">

                    {/* Search Input */}
                    <div className="md:col-span-6 relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                            type="text"
                            placeholder="Filter by title, venue, or host..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#0E1424]/85 border border-cyan-400/18 text-[#F4F7FF] placeholder-[#94A3B8] text-sm focus:outline-none focus:border-[#38BDF8] transition-colors"
                        />
                        {searchTerm && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#94A3B8] hover:text-[#F4F7FF] cursor-pointer"
                                aria-label="Clear search"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Time Filter Tabs with Shared FLIP Indicator */}
                    <div ref={tabBarRef} className="relative md:col-span-4 flex items-center bg-[#0E1424]/85 p-1 rounded-lg border border-cyan-400/18">
                        <span
                            aria-hidden="true"
                            style={tabIndicator.style}
                            className="shared-pill-indicator pointer-events-none absolute top-0 left-0 rounded-md bg-[#2563EB] shadow-[0_0_14px_rgba(37,99,235,0.35)]"
                        />
                        <button
                            ref={tabIndicator.setItemRef("all")}
                            type="button"
                            onClick={() => setSelectedTab("all")}
                            className={`relative z-10 flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                selectedTab === "all"
                                    ? "text-[#F4F7FF] font-semibold"
                                    : "text-[#94A3B8] hover:text-[#F4F7FF]"
                            }`}
                        >
                            All Events
                        </button>
                        <button
                            ref={tabIndicator.setItemRef("upcoming")}
                            type="button"
                            onClick={() => setSelectedTab("upcoming")}
                            className={`relative z-10 flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                selectedTab === "upcoming"
                                    ? "text-[#F4F7FF] font-semibold"
                                    : "text-[#94A3B8] hover:text-[#F4F7FF]"
                            }`}
                        >
                            Upcoming
                        </button>
                        <button
                            ref={tabIndicator.setItemRef("today")}
                            type="button"
                            onClick={() => setSelectedTab("today")}
                            className={`relative z-10 flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                selectedTab === "today"
                                    ? "text-[#F4F7FF] font-semibold"
                                    : "text-[#94A3B8] hover:text-[#F4F7FF]"
                            }`}
                        >
                            Today
                        </button>
                    </div>

                    {/* Sort Dropdown */}
                    <div className="md:col-span-2 relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full py-2.5 px-3 rounded-lg bg-[#0E1424]/85 border border-cyan-400/18 text-[#F4F7FF] text-xs font-medium focus:outline-none focus:border-[#38BDF8] transition-colors cursor-pointer appearance-none"
                        >
                            <option value="soonest">Sort: Soonest</option>
                            <option value="latest">Sort: Latest</option>
                            <option value="title">Sort: Title (A-Z)</option>
                        </select>
                        <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8] pointer-events-none" />
                    </div>
                </div>

                {/* Filter Meta Info */}
                <div className="flex items-center justify-between text-xs text-[#94A3B8] pt-1">
                    <span className="font-mono">
                        SHOWING {filteredEvents.length} {filteredEvents.length === 1 ? "EVENT" : "EVENTS"}
                    </span>
                    {(searchTerm || selectedTab !== "all" || selectedCategory !== "all") && (
                        <button
                            onClick={() => {
                                clearSearch()
                                setSelectedTab("all")
                                setSelectedCategory("all")
                            }}
                            className="text-[#38BDF8] hover:underline cursor-pointer"
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            </div>

            {/* 3-Column Event Grid */}
            <RevealSection className="mt-6">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className="h-48 rounded-xl bg-[#0E1424] border border-slate-400/16 animate-pulse"
                            />
                        ))}
                    </div>
                ) : filteredEvents.length > 0 ? (
                    <div
                        key={`${selectedCategory}-${selectedTab}-${sortBy}`}
                        className="panel-swap-enter grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                    >
                        {filteredEvents.map((event) => (
                            <TicketCard
                                key={event._id}
                                event={event}
                                onSelect={setSelectedEvent}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="slate-panel text-center py-16 rounded-xl p-8 max-w-lg mx-auto">
                        <Search className="w-8 h-8 text-[#38BDF8] mx-auto mb-3" />
                        <h3 className="text-lg font-bold tracking-tight text-[#F4F7FF]">No Events Found</h3>
                        <p className="text-[#94A3B8] text-sm mt-1.5">
                            No scheduled events matched your current search or category filters.
                        </p>
                        <div className="mt-5 flex justify-center gap-3">
                            <button
                                onClick={() => {
                                    clearSearch()
                                    setSelectedTab("all")
                                    setSelectedCategory("all")
                                }}
                                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#080C16] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] cursor-pointer"
                            >
                                Clear Filters
                            </button>
                            {isOrganizer && (
                                <Link
                                    to="/events/create"
                                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-[#F4F7FF]"
                                >
                                    Host Event
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </RevealSection>

            <EventDetailDrawer
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </div>
    )
}
