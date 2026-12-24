import {
    useEffect,
    useState
} from "react"

import api from "../api/axios"
import { RevealSection } from "../utils/motion"

import {
    ShieldCheck,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Clock,
    Users,
    Loader2
} from "lucide-react"

const buttonClass =
    "rounded-lg border border-cyan-400/20 bg-[#0E1424]/80 px-4 py-2 text-xs font-semibold text-[#F4F7FF] hover:border-cyan-400/50 disabled:opacity-50 cursor-pointer transition-colors"

export default function AdminApplications() {

    const [applications, setApplications] = useState([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [busy, setBusy] = useState(false)
    const [reviewState, setReviewState] = useState({})
    const [error, setError] = useState("")
    const [notes, setNotes] = useState({})
    const [success, setSuccess] = useState("")

    async function load(target = page) {
        setBusy(true)
        setError("")
        try {
            const { data } = await api.get(
                "/auth/admin/organizer-applications",
                { params: { page: target } }
            )
            setApplications(data.applications || [])
            setPage(data.page)
            setTotalPages(data.totalPages)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load applications"
            )
        } finally {
            setBusy(false)
        }
    }

    useEffect(() => {
        load(1)
    }, [])

    async function review(id, decision) {
        const note = (notes[id] || "").trim()
        if (decision === "rejected" && !note) {
            setError("Enter a rejection reason first.")
            return
        }

        setBusy(true)
        setReviewState(old => ({ ...old, [id]: decision }))
        setError("")
        setSuccess("")

        try {
            await api.patch(
                `/auth/admin/organizer-applications/${id}`,
                { decision, note }
            )
            setSuccess(`Application ${decision} successfully.`)
            await load(page)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to review application"
            )
        } finally {
            setReviewState(old => {
                const next = { ...old }
                delete next[id]
                return next
            })
            setBusy(false)
        }
    }

    const pendingCount = applications.filter(
        user => user.organizerStatus === "pending"
    ).length

    const approvedCount = applications.filter(
        user => user.organizerStatus === "approved"
    ).length

    const rejectedCount = applications.filter(
        user => user.organizerStatus === "rejected"
    ).length

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cyan-400/15 pb-6">
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#0E1424]/80 px-3 py-1 text-xs font-mono text-[#38BDF8] shadow-[0_0_16px_rgba(6,182,212,0.14)]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>ADMIN WORKSPACE</span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F7FF] sm:text-4xl">
                        Organizer Applications
                    </h1>
                    <p className="mt-1.5 text-sm text-[#94A3B8]">
                        Review club and society requests before granting event hosting privileges.
                    </p>
                </div>

                <button
                    disabled={busy}
                    onClick={() => load(page)}
                    className={`${buttonClass} flex items-center gap-2`}
                >
                    <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
                    Refresh
                </button>
            </div>

            {/* Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="slate-panel rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                        <span>Applications</span>
                        <Users className="w-4 h-4 text-[#3B82F6]" />
                    </div>
                    <p className="mt-2 font-mono text-3xl font-bold text-[#F4F7FF]">
                        {applications.length}
                    </p>
                </div>
                <div className="slate-panel rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                        <span>Pending</span>
                        <Clock className="w-4 h-4 text-[#6366F1]" />
                    </div>
                    <p className="mt-2 font-mono text-3xl font-bold text-[#A5B4FC]">
                        {pendingCount}
                    </p>
                </div>
                <div className="slate-panel rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                        <span>Approved</span>
                        <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />
                    </div>
                    <p className="mt-2 font-mono text-3xl font-bold text-[#38BDF8]">
                        {approvedCount}
                    </p>
                </div>
                <div className="slate-panel rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                        <span>Rejected</span>
                        <XCircle className="w-4 h-4 text-rose-400" />
                    </div>
                    <p className="mt-2 font-mono text-3xl font-bold text-rose-300">
                        {rejectedCount}
                    </p>
                </div>
            </div>

            {error && (
                <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3.5 text-sm text-rose-200">
                    {error}
                </p>
            )}

            {success && (
                <p role="status" className="flex items-center gap-2 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 p-3.5 text-sm text-[#38BDF8]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{success}</span>
                </p>
            )}

            {busy && (
                <p className="text-center font-mono text-xs text-[#94A3B8]">
                    Loading applications...
                </p>
            )}

            {!busy && applications.length === 0 && (
                <div className="slate-panel rounded-xl p-12 text-center">
                    <Users className="mx-auto mb-3 h-8 w-8 text-[#3B82F6]" />
                    <h2 className="text-lg font-bold tracking-tight text-[#F4F7FF]">
                        No applications found
                    </h2>
                    <p className="mt-1 text-sm text-[#94A3B8]">
                        Organizer requests will appear here.
                    </p>
                </div>
            )}

            {/* Approval Queue */}
            {applications.length > 0 && (
                <RevealSection className="space-y-4">
                    {applications.map(user => {
                        const application = user.organizerApplication || {}
                        const status = user.organizerStatus

                        return (
                            <article
                                key={user.id}
                                className="slate-panel rounded-xl p-6 space-y-5 hover:border-[#3B82F6]/50"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563EB] text-sm font-bold text-[#F4F7FF]">
                                            {user.name?.[0]?.toUpperCase() || "U"}
                                        </div>
                                        <div>
                                            <h2 className="text-base font-bold tracking-tight text-[#F4F7FF]">
                                                {user.name}
                                            </h2>
                                            <p className="text-xs text-[#94A3B8]">{user.email}</p>
                                        </div>
                                    </div>

                                    <span className={`rounded-full px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider ${
                                        status === "approved"
                                            ? "bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8]"
                                            : status === "rejected"
                                                ? "bg-rose-500/15 border border-rose-500/35 text-rose-300"
                                                : "bg-[#6366F1]/15 border border-[#6366F1]/35 text-[#A5B4FC]"
                                    }`}>
                                        {status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 border-t border-slate-400/16 pt-4 items-start">
                                    <div className="lg:col-span-4 space-y-1.5">
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                                            Organization
                                        </p>
                                        <p className="text-sm font-semibold text-[#F4F7FF]">
                                            {application.organization}
                                        </p>
                                        {application.submittedAt && (
                                            <p className="font-mono text-[11px] text-[#94A3B8]">
                                                {new Date(application.submittedAt).toLocaleString()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-5">
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] mb-1">
                                            Application Reason
                                        </p>
                                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#94A3B8]">
                                            {application.reason}
                                        </p>
                                        {status !== "pending" && (
                                            <p className="mt-3 text-xs text-[#94A3B8]">
                                                Review Note: <span className="text-[#F4F7FF]">{application.reviewNote || "None"}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-3 space-y-3">
                                        {status === "pending" ? (
                                            <>
                                                <textarea
                                                    rows={2}
                                                    maxLength={500}
                                                    placeholder="Review note (required to reject)..."
                                                    className="w-full rounded-lg border border-cyan-400/20 bg-[#070912]/85 p-2.5 text-xs text-[#F4F7FF] placeholder-[#94A3B8] outline-none focus:border-[#38BDF8] focus:shadow-[0_0_14px_rgba(6,182,212,0.18)]"
                                                    value={notes[user.id] || ""}
                                                    onChange={e =>
                                                        setNotes(old => ({
                                                            ...old,
                                                            [user.id]: e.target.value
                                                        }))
                                                    }
                                                />

                                                <div className="grid grid-cols-2 gap-2 text-xs">
                                                    <button
                                                        disabled={busy}
                                                        onClick={() => review(user.id, "approved")}
                                                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] font-semibold transition-all disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {reviewState[user.id] === "approved" && (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
                                                        )}
                                                        <span>{reviewState[user.id] === "approved" ? "Approving..." : "Approve"}</span>
                                                    </button>

                                                    <button
                                                        disabled={busy}
                                                        onClick={() => review(user.id, "rejected")}
                                                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-300 font-semibold hover:bg-rose-500/20 transition-all disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {reviewState[user.id] === "rejected" && (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
                                                        )}
                                                        <span>{reviewState[user.id] === "rejected" ? "Rejecting..." : "Reject"}</span>
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <span className="inline-block font-mono text-xs text-[#94A3B8]">
                                                REVIEWED
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </RevealSection>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
                <button
                    className={buttonClass}
                    disabled={busy || page <= 1}
                    onClick={() => load(page - 1)}
                >
                    Previous
                </button>

                <span className="font-mono text-xs text-[#94A3B8]">
                    Page {page} of {totalPages}
                </span>

                <button
                    className={buttonClass}
                    disabled={busy || page >= totalPages}
                    onClick={() => load(page + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    )
}
