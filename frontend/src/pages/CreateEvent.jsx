
import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { createEvent } from "../api/axios"
import { useAuth } from "../api/AuthContext"
import TicketCard from "../components/TicketCard"

import {
    Plus,
    Calendar,
    MapPin,
    Users,
    AlignLeft,
    Type,
    Sparkles,
    ArrowLeft,
    AlertCircle,
    Eye,
    ImagePlus,
    X
} from "lucide-react"

export default function CreateEvent() {
    const navigate = useNavigate()
    const { user } = useAuth()

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [date, setDate] = useState("")
    const [location, setLocation] = useState("")
    const [capacity, setCapacity] = useState("")

    const [banner, setBanner] = useState(null)
    const [bannerPreview, setBannerPreview] = useState("")

    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (!banner) {
            setBannerPreview("")
            return
        }

        const previewUrl = URL.createObjectURL(banner)

        setBannerPreview(previewUrl)

        return () => URL.revokeObjectURL(previewUrl)
    }, [banner])

    function handleBannerChange(e) {
        const file = e.target.files?.[0]

        if (!file) return

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Choose a JPG, PNG, or WEBP image.')
            e.target.value = ''
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Banner image must be 5 MB or smaller.')
            e.target.value = ''
            return
        }

        setError("")
        setBanner(file)
    }

    async function handleSubmit(e) {
        e.preventDefault()

        setError("")
        setSubmitting(true)

        try {
            const data = await createEvent({
                title,
                description,
                date,
                location,
                capacity: capacity === "" ? null : Number(capacity),
                banner
            })

            if (data?.event) {
                navigate(`/events/${data.event._id}`)
            } else {
                setError(
                    data?.message ||
                    "Failed to publish event. Please check your inputs."
                )
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong while publishing your event."
            )
        } finally {
            setSubmitting(false)
        }
    }

    const previewEvent = {
        _id: "preview-id",
        title: title || "Your Event Title Goes Here",

        description: description ||
            "Detailed description of what attendees can expect, schedule highlights, and key speaker info...",

        date: date || new Date().toISOString(),

        location: location || "Campus Auditorium / Hall 101",

        capacity: capacity === "" ? null : Number(capacity),

        banner: bannerPreview
            ? { url: bannerPreview }
            : null,

        organizer: {
            name: user?.name || "Your Organization"
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">

            <div className="flex items-center justify-between pb-6 mb-8 border-b border-white/10">

                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Events Feed
                </Link>

                <span className="text-xs font-mono text-amber-400 tracking-wider">
                    ORGANIZER STUDIO
                </span>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0c101a]/90 border border-white/10 backdrop-blur-2xl shadow-2xl space-y-6">

                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/20 mb-2">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            NEW GATHERING
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            Host a Campus Event
                        </h1>

                        <p className="text-slate-400 text-sm mt-1">
                            Publish your event details. Add an optional banner to make it stand out.
                        </p>
                    </div>

                    {error && (
                        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono flex items-start gap-2.5">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div>
                            <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                Event Title *
                            </label>

                            <div className="relative">
                                <Type className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                                <input
                                    type="text"
                                    placeholder="e.g. Annual Campus Hackathon 2026"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06080e] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/60"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                Description *
                            </label>

                            <div className="relative">
                                <AlignLeft className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />

                                <textarea
                                    placeholder="Explain the schedule, rules, target audience, and perks..."
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={4}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06080e] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/60 resize-none leading-relaxed"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <div>
                                <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                    Date *
                                </label>

                                <div className="relative">
                                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                                    <input
                                        type="date"
                                        value={date}
                                        onChange={e => setDate(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06080e] border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/60 [color-scheme:dark]"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                    Venue / Hall Location *
                                </label>

                                <div className="relative">
                                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                                    <input
                                        type="text"
                                        placeholder="e.g. Science Block Amphitheater"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06080e] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/60"
                                        required
                                    />
                                </div>
                            </div>

                        </div>

                        <div>
                            <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                Capacity Cap
                                <span className="text-slate-500 lowercase">
                                    (optional - leave blank for open entry)
                                </span>
                            </label>

                            <div className="relative">
                                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                                <input
                                    type="number"
                                    placeholder="e.g. 150"
                                    value={capacity}
                                    onChange={e => setCapacity(e.target.value)}
                                    min="1"
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#06080e] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400/60"
                                />
                            </div>
                        </div>

                        {/* EVENT BANNER UPLOAD */}

                        <div>

                            <label className="block text-xs font-mono font-semibold text-slate-300 uppercase mb-1.5">
                                Event Banner
                                <span className="text-slate-500 normal-case">
                                    (optional)
                                </span>
                            </label>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#06080e] px-5 py-6 text-center hover:border-amber-400/50 transition">

                                <ImagePlus className="mb-2 h-7 w-7 text-amber-400" />

                                <span className="text-sm font-semibold text-white">
                                    Choose an event banner
                                </span>

                                <span className="mt-1 text-xs text-slate-500">
                                    JPG, PNG or WEBP · Maximum 5 MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleBannerChange}
                                    className="sr-only"
                                />

                            </label>

                            {banner && (
                                <div className="mt-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs text-slate-300">

                                    <span className="truncate">
                                        {banner.name}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setBanner(null)}
                                        className="ml-3 text-rose-300 hover:text-rose-200"
                                        aria-label="Remove selected banner"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>

                                </div>
                            )}

                            {bannerPreview && (
                                <img
                                    src={bannerPreview}
                                    alt="Selected event banner preview"
                                    className="mt-3 max-h-52 w-full rounded-xl border border-white/10 object-cover"
                                />
                            )}

                        </div>

                        <div className="pt-4">

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3.5 px-6 rounded-2xl font-bold text-sm bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xl shadow-amber-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <Plus className="w-4 h-4 stroke-[2.5]" />

                                <span>
                                    {submitting
                                        ? "PUBLISHING EVENT…"
                                        : "PUBLISH CAMPUS EVENT"}
                                </span>
                            </button>

                        </div>

                    </form>

                </div>

                {/* LIVE PREVIEW */}

                <div className="lg:col-span-5 space-y-4">

                    <div className="flex items-center gap-2 px-1 text-xs font-mono text-slate-400">
                        <Eye className="w-4 h-4 text-amber-400" />
                        LIVE EVENT PREVIEW
                    </div>

                    <div className="p-4 rounded-3xl bg-[#0c101a]/80 border border-white/10 shadow-2xl">

                        <TicketCard event={previewEvent} />

                        <p className="text-[11px] font-mono text-slate-500 text-center mt-3">
                            This is how your event appears in the campus discovery feed.
                        </p>

                    </div>

                    <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed space-y-1.5">

                        <p className="font-bold text-amber-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            Organizer Best Practices
                        </p>

                        <p>• Use a landscape banner (16:9) for the best display.</p>
                        <p>• Use clear check-in times and venue directions in the description.</p>
                        <p>• Set an accurate capacity cap if your venue has limited seats.</p>

                    </div>

                </div>

            </div>
        </div>
    )
}
