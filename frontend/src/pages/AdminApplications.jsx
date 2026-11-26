
import {
    useEffect,
    useState
} from "react"

import api from "../api/axios"

import {
    ShieldCheck,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Clock,
    Users
} from "lucide-react"

const buttonClass =
    "rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/5 disabled:opacity-50"

export default function AdminApplications() {

    const [applications, setApplications] = useState([])

    const [page, setPage] = useState(1)

    const [totalPages, setTotalPages] = useState(1)

    const [busy, setBusy] = useState(false)

    const [error, setError] = useState("")

    const [notes, setNotes] = useState({})

    const [success, setSuccess] = useState("")

    async function load(target = page) {

        setBusy(true)

        setError("")

        try {

            const { data } = await api.get(

                "/auth/admin/organizer-applications",

                {
                    params: {
                        page: target
                    }
                }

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

        setError("")

        setSuccess("")

        try {

            await api.patch(

                `/auth/admin/organizer-applications/${id}`,

                {
                    decision,
                    note
                }

            )

            setSuccess(`Application ${decision} successfully.`)

            await load(page)

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to review application"

            )

        } finally {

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

        <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-mono text-amber-300">

                        <ShieldCheck className="h-4 w-4" />

                        ADMIN WORKSPACE

                    </div>

                    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">

                        Organizer Applications

                    </h1>

                    <p className="mt-2 text-sm text-slate-400">

                        Review requests before granting event hosting privileges.

                    </p>

                </div>

                <button

                    disabled={busy}

                    onClick={() => load(page)}

                    className={`${buttonClass} flex items-center gap-2`}

                >

                    <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />

                    Refresh

                </button>

            </div>

            <p className="text-xs text-slate-500">

                Application statistics for the current page

            </p>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                <div className="neon-card p-5">

                    <Users className="mb-2 h-6 w-6 text-blue-400" />

                    <p className="text-xs text-slate-400">

                        Applications

                    </p>

                    <p className="mt-2 text-3xl font-bold">

                        {applications.length}

                    </p>

                </div>

                <div className="neon-card p-5">

                    <Clock className="mb-2 h-6 w-6 text-amber-400" />

                    <p className="text-xs text-slate-400">

                        Pending

                    </p>

                    <p className="mt-2 text-3xl font-bold text-amber-400">

                        {pendingCount}

                    </p>

                </div>

                <div className="neon-card p-5">

                    <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-400" />

                    <p className="text-xs text-slate-400">

                        Approved

                    </p>

                    <p className="mt-2 text-3xl font-bold text-emerald-400">

                        {approvedCount}

                    </p>

                </div>

                <div className="neon-card p-5">

                    <XCircle className="mb-2 h-6 w-6 text-rose-400" />

                    <p className="text-xs text-slate-400">

                        Rejected

                    </p>

                    <p className="mt-2 text-3xl font-bold text-rose-400">

                        {rejectedCount}

                    </p>

                </div>

            </div>

            {error && (

                <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">

                    {error}

                </p>

            )}

            {success && (

                <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">

                    {success}

                </p>

            )}

            {busy && (

                <p className="text-center text-slate-400">

                    Loading applications...

                </p>

            )}

            {!busy && applications.length === 0 && (

                <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">

                    <Users className="mx-auto mb-4 h-10 w-10 text-slate-500" />

                    <h2 className="text-xl font-bold">

                        No applications found

                    </h2>

                    <p className="mt-2 text-sm text-slate-400">

                        Organizer requests will appear here.

                    </p>

                </div>

            )}

            <div className="space-y-4">

                {applications.map(user => {

                    const application =
                        user.organizerApplication || {}

                    const status = user.organizerStatus

                    const statusClass =

                        status === "approved"

                            ? "bg-emerald-400/10 text-emerald-300"

                            : status === "rejected"

                                ? "bg-rose-400/10 text-rose-300"

                                : "bg-amber-400/10 text-amber-300"

                    return (

                        <article

                            key={user.id}

                            className="neon-card space-y-5 p-6"

                        >

                            <div className="flex flex-wrap items-center justify-between gap-3">

                                <div className="flex items-center gap-3">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-xl font-bold text-amber-300">

                                        {user.name?.[0]?.toUpperCase() || "U"}

                                    </div>

                                    <div>

                                        <h2 className="text-lg font-bold text-white">

                                            {user.name}

                                        </h2>

                                        <p className="text-sm text-slate-400">

                                            {user.email}

                                        </p>

                                    </div>

                                </div>

                                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass}`}>

                                    {status}

                                </span>

                            </div>

                            <div className="space-y-3 border-t border-white/10 pt-4">

                                <div>

                                    <p className="text-xs uppercase tracking-wider text-slate-500">

                                        Organization

                                    </p>

                                    <p className="mt-1 text-sm font-semibold">

                                        {application.organization}

                                    </p>

                                </div>

                                <div>

                                    <p className="text-xs uppercase tracking-wider text-slate-500">

                                        Application Reason

                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">

                                        {application.reason}

                                    </p>

                                </div>

                                {application.submittedAt && (

                                    <p className="text-xs text-slate-500">

                                        Submitted:{" "}

                                        {new Date(application.submittedAt).toLocaleString()}

                                    </p>

                                )}

                            </div>

                            {status === "pending" ? (

                                <>

                                    <label className="block space-y-2">

                                        <span className="text-sm text-slate-300">

                                            Review note (required for rejection)

                                        </span>

                                        <textarea

                                            rows={3}

                                            maxLength={500}

                                            placeholder="Enter your review note..."

                                            className="w-full rounded-xl border border-white/15 bg-[#06080e] p-3 text-sm text-white outline-none focus:border-amber-400"

                                            value={notes[user.id] || ""}

                                            onChange={e =>

                                                setNotes(old => ({

                                                    ...old,

                                                    [user.id]: e.target.value

                                                }))

                                            }

                                        />

                                    </label>

                                    <div className="grid grid-cols-2 gap-3">

                                        <button

                                            disabled={busy}

                                            onClick={() => review(user.id, "approved")}

                                            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"

                                        >

                                            <CheckCircle2 className="h-4 w-4" />

                                            Approve

                                        </button>

                                        <button

                                            disabled={busy}

                                            onClick={() => review(user.id, "rejected")}

                                            className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 font-bold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"

                                        >

                                            <XCircle className="h-4 w-4" />

                                            Reject

                                        </button>

                                    </div>

                                </>

                            ) : (

                                <div className="rounded-xl bg-white/5 p-4 text-sm text-slate-400">

                                    Review Note:{" "}

                                    {application.reviewNote || "None"}

                                </div>

                            )}

                        </article>

                    )

                })}

            </div>

            <div className="flex items-center justify-between gap-3">

                <button

                    className={buttonClass}

                    disabled={busy || page <= 1}

                    onClick={() => load(page - 1)}

                >

                    Previous

                </button>

                <span className="text-sm text-slate-400">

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
