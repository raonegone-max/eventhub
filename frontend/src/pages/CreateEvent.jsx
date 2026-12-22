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
    ArrowLeft,
    AlertCircle,
    Eye,
    ImagePlus,
    X
} from "lucide-react"

const inputClass =
    "w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#080C16] border border-slate-400/16 text-[#F4F7FF] placeholder-[#94A3B8] text-sm focus:outline-none focus:border-[#3B82F6] transition-colors"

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
        banner: bannerPreview ? { url: bannerPreview } : null,
        organizer: {
            name: user?.name || "Your Organization"
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-400/16">
                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Events
                </Link>

                <span className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
                    ORGANIZER STUDIO
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                {/* Left: Event Form */}
                <div className="lg:col-span-7 slate-panel rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#2563EB]/15 border border-[#2563EB]/30 font-mono text-[11px] uppercase tracking-wider text-[#93C5FD]">
                            New Gathering
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F7FF]">
                            Host a Campus Event
                        </h1>
                        <p className="text-[#94A3B8] text-sm">
                            Publish your event details and add an optional banner image.
                        </p>
                    </div>

                    {error && (
                        <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs font-mono flex items-start gap-2.5">
                            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                Event Title *
                            </label>
                            <div className="relative">
                                <Type className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                                <input
                                    type="text"
                                    placeholder="e.g. Annual Campus Hackathon 2026"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                Description *
                            </label>
                            <div className="relative">
                                <AlignLeft className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8]" />
                                <textarea
                                    placeholder="Explain the schedule, rules, target audience, and perks..."
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={4}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#080C16] border border-slate-400/16 text-[#F4F7FF] placeholder-[#94A3B8] text-sm focus:outline-none focus:border-[#3B82F6] resize-none leading-relaxed transition-colors"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                    Date *
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={e => setDate(e.target.value)}
                                        className={`${inputClass} font-mono [color-scheme:dark]`}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                    Venue / Hall Location *
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                                    <input
                                        type="text"
                                        placeholder="e.g. Science Block Amphitheater"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                Capacity Cap{" "}
                                <span className="text-[#94A3B8] normal-case">(optional - leave blank for open entry)</span>
                            </label>
                            <div className="relative">
                                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                                <input
                                    type="number"
                                    placeholder="e.g. 150"
                                    value={capacity}
                                    onChange={e => setCapacity(e.target.value)}
                                    min="1"
                                    className={`${inputClass} font-mono`}
                                />
                            </div>
                        </div>

                        {/* EVENT BANNER UPLOAD */}
                        <div>
                            <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                Event Banner <span className="text-[#94A3B8] normal-case">(optional)</span>
                            </label>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-400/25 bg-[#080C16] px-5 py-6 text-center hover:border-[#3B82F6] transition-colors">
                                <ImagePlus className="mb-2 h-6 w-6 text-[#38BDF8]" />
                                <span className="text-sm font-semibold text-[#F4F7FF]">
                                    Choose an event banner
                                </span>
                                <span className="mt-1 text-xs text-[#94A3B8]">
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
                                <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-400/16 bg-[#080C16] px-3 py-2 text-xs text-[#94A3B8]">
                                    <span className="truncate">{banner.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => setBanner(null)}
                                        className="ml-3 text-[#94A3B8] hover:text-rose-300 cursor-pointer"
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
                                    className="mt-3 max-h-52 w-full rounded-xl border border-slate-400/16 object-cover"
                                />
                            )}
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3 px-6 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                <span>
                                    {submitting ? "PUBLISHING EVENT…" : "PUBLISH CAMPUS EVENT"}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right: Live Preview */}
                <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#94A3B8]">
                        <Eye className="w-4 h-4 text-[#38BDF8]" />
                        <span>Live Event Preview</span>
                    </div>

                    <div className="slate-panel rounded-2xl p-4 space-y-3">
                        <TicketCard event={previewEvent} />
                        <p className="font-mono text-[11px] text-[#94A3B8] text-center">
                            Live preview of how your card appears in the campus feed.
                        </p>
                    </div>

                    <div className="slate-panel p-5 rounded-xl text-xs text-[#94A3B8] leading-relaxed space-y-1.5">
                        <p className="font-semibold text-[#F4F7FF]">Organizer Best Practices</p>
                        <p>• Use a 16:9 landscape banner for sharp thumbnail framing.</p>
                        <p>• Include check-in opening times and hall directions in the description.</p>
                        <p>• Set a capacity cap when venue seating is limited.</p>
                    </div>
                </div>

            </div>
        </div>
    )
}
