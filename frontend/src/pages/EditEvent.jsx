import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"

import {
    getEventById,
    updateEvent
} from "../api/axios"

import { useAuth } from "../api/AuthContext"
import TicketCard from "../components/TicketCard"

import {
    Calendar,
    MapPin,
    Users,
    AlignLeft,
    Type,
    ArrowLeft,
    AlertCircle,
    Eye,
    Save,
    ImagePlus,
    X
} from "lucide-react"

const inputClass =
    "w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#080C16] border border-slate-400/16 text-[#F4F7FF] placeholder-[#94A3B8] text-sm focus:outline-none focus:border-[#3B82F6] transition-colors"

export default function EditEvent() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [loading, setLoading] = useState(true)

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [date, setDate] = useState("")
    const [location, setLocation] = useState("")
    const [capacity, setCapacity] = useState("")

    const [currentBanner, setCurrentBanner] = useState("")
    const [banner, setBanner] = useState(null)
    const [bannerPreview, setBannerPreview] = useState("")
    const [removeBanner, setRemoveBanner] = useState(false)

    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        async function loadEvent() {
            try {
                const data = await getEventById(id)

                if (data?.event) {
                    setTitle(data.event.title || "")
                    setDescription(data.event.description || "")
                    setDate(
                        data.event.date
                            ? data.event.date.slice(0, 10)
                            : ""
                    )
                    setLocation(data.event.location || "")
                    setCapacity(data.event.capacity ?? "")
                    setCurrentBanner(data.event.banner?.url || "")
                } else {
                    setError(
                        data?.message ||
                        "Unable to load this event."
                    )
                }
            } catch (err) {
                console.error(err)
                setError("Unable to load this event.")
            } finally {
                setLoading(false)
            }
        }

        loadEvent()
    }, [id])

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
        setRemoveBanner(false)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            const data = await updateEvent(id, {
                title,
                description,
                date,
                location,
                capacity: capacity === "" ? null : Number(capacity),
                banner,
                removeBanner: removeBanner && !banner
            })

            if (data?.event) {
                navigate(`/events/${id}`)
            } else {
                setError(data?.message || "Failed to update event.")
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong updating the event."
            )
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] border-t-transparent animate-spin mx-auto mb-4" />
                <p className="text-[#94A3B8] font-mono text-xs">
                    Loading event details for editing...
                </p>
            </div>
        )
    }

    const displayedBanner =
        bannerPreview ||
        (!removeBanner ? currentBanner : "")

    const previewEvent = {
        _id: id,
        title: title || "Your Event Title",
        description: description || "Event description preview...",
        date: date || new Date().toISOString(),
        location: location || "Venue Location",
        capacity: capacity === "" ? null : Number(capacity),
        banner: displayedBanner ? { url: displayedBanner } : null,
        organizer: {
            name: user?.name || "Organizer"
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">

            <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-400/16">
                <Link
                    to={`/events/${id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Cancel Editing
                </Link>

                <span className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
                    EDIT MODE
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                <div className="lg:col-span-7 slate-panel rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#2563EB]/15 border border-[#2563EB]/30 font-mono text-[11px] uppercase tracking-wider text-[#93C5FD]">
                            Update Event Pass
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F7FF]">
                            Edit Event Details
                        </h1>
                        <p className="text-[#94A3B8] text-sm">
                            Modify event details or replace/remove its banner.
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
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={4}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#080C16] border border-slate-400/16 text-[#F4F7FF] text-sm focus:outline-none focus:border-[#3B82F6] resize-none leading-relaxed transition-colors"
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
                                <span className="text-[#94A3B8] normal-case">(optional - blank for unlimited)</span>
                            </label>
                            <div className="relative">
                                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                                <input
                                    type="number"
                                    placeholder="Unlimited"
                                    value={capacity}
                                    onChange={e => setCapacity(e.target.value)}
                                    min="1"
                                    className={`${inputClass} font-mono`}
                                />
                            </div>
                        </div>

                        {/* BANNER MANAGEMENT */}
                        <div>
                            <label className="block font-mono text-xs font-semibold text-[#94A3B8] uppercase mb-1.5">
                                Event Banner <span className="text-[#94A3B8] normal-case">(optional)</span>
                            </label>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-400/25 bg-[#080C16] px-5 py-6 text-center hover:border-[#3B82F6] transition-colors">
                                <ImagePlus className="mb-2 h-6 w-6 text-[#38BDF8]" />
                                <span className="text-sm font-semibold text-[#F4F7FF]">
                                    Choose a replacement banner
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

                            {displayedBanner && (
                                <div className="mt-3 relative">
                                    <img
                                        src={displayedBanner}
                                        alt="Event banner"
                                        className="max-h-52 w-full rounded-xl border border-slate-400/16 object-cover"
                                    />

                                    {!banner && (
                                        <button
                                            type="button"
                                            onClick={() => setRemoveBanner(true)}
                                            className="absolute right-2 top-2 rounded-lg border border-slate-400/16 bg-[#080C16] p-1.5 text-[#F4F7FF] hover:bg-rose-600 cursor-pointer"
                                            title="Remove current banner"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            )}

                            {banner && (
                                <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-400/16 bg-[#080C16] px-3 py-2 text-xs text-[#94A3B8]">
                                    <span className="truncate">{banner.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => setBanner(null)}
                                        className="ml-3 text-[#94A3B8] hover:text-rose-300 cursor-pointer"
                                        aria-label="Remove selected replacement"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}

                            {removeBanner && (
                                <p className="mt-2 text-xs text-rose-300">
                                    The current banner will be removed when you save.
                                </p>
                            )}
                        </div>

                        <div className="pt-2 flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 py-3 px-6 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Save className="w-4 h-4" />
                                <span>
                                    {submitting ? "SAVING CHANGES…" : "SAVE CHANGES"}
                                </span>
                            </button>

                            <Link
                                to={`/events/${id}`}
                                className="px-5 py-3 rounded-lg font-medium text-sm bg-[#080C16] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] text-center"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#94A3B8]">
                        <Eye className="w-4 h-4 text-[#38BDF8]" />
                        <span>Live Event Preview</span>
                    </div>

                    <div className="slate-panel rounded-2xl p-4">
                        <TicketCard event={previewEvent} />
                    </div>
                </div>

            </div>
        </div>
    )
}
