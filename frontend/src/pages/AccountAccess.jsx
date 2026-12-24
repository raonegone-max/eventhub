import {
    useState,
    useEffect
} from "react"

import {
    Link,
    useLocation,
    useNavigate
} from "react-router-dom"

import { useAuth } from "../api/AuthContext"

import api from "../api/axios"

import {
    GraduationCap,
    ShieldCheck,
    Clock,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Send,
    Loader2
} from "lucide-react"

const buttonClass =
    "rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#F4F7FF] hover:bg-[#3B82F6] shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all disabled:opacity-50 cursor-pointer"

const secondaryClass =
    "rounded-lg border border-cyan-400/20 bg-[#070912]/80 px-5 py-2.5 text-sm font-medium text-[#F4F7FF] hover:border-cyan-400/50 transition-colors disabled:opacity-50 cursor-pointer"

const fieldClass =
    "w-full rounded-lg border border-cyan-400/20 bg-[#070912]/85 px-4 py-2.5 text-sm text-[#F4F7FF] placeholder-[#94A3B8] outline-none focus:border-[#38BDF8] focus:shadow-[0_0_16px_rgba(6,182,212,0.18)] transition-all"

export default function AccountAccess() {

    const {
        user,
        isAdmin,
        refreshUser,
        switchRole
    } = useAuth()

    const navigate = useNavigate()
    const location = useLocation()

    const [organization, setOrganization] = useState("")
    const [reason, setReason] = useState("")
    const [busy, setBusy] = useState(false)
    const [syncingProfile, setSyncingProfile] = useState(false)
    const [actionState, setActionState] = useState("idle") // idle | pending | submitted
    const [error, setError] = useState("")
    const [showForm, setShowForm] = useState(
        Boolean(location.state?.apply)
    )

    const status = user?.organizerStatus || "none"
    const application = user?.organizerApplication

    useEffect(() => {
        let mounted = true
        setSyncingProfile(true)
        refreshUser()
            .catch(() => {
                if (mounted) {
                    setError("Could not refresh account status.")
                }
            })
            .finally(() => {
                if (mounted) {
                    setSyncingProfile(false)
                }
            })
        return () => {
            mounted = false
        }
    }, [refreshUser])

    async function run(action) {
        setBusy(true)
        setError("")
        try {
            await action()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Request failed."
            )
        } finally {
            setBusy(false)
        }
    }

    function enter(role) {
        return run(async () => {
            const success = await switchRole(role)
            if (!success) {
                throw new Error(
                    "Unable to switch mode. Refresh your approval status."
                )
            }
            const destination = location.state?.destination
            navigate(
                role === "organizer"
                    ? "/organizer-dashboard"
                    : destination === "/my-rsvps"
                        ? "/my-rsvps"
                        : "/events",
                { replace: true }
            )
        })
    }

    function apply(e) {
        e.preventDefault()
        setActionState("pending")
        return run(async () => {
            await api.post(
                "/auth/organizer-application",
                { organization, reason }
            )
            await refreshUser()
            setActionState("submitted")
            setShowForm(false)
        }).catch(() => {
            setActionState("idle")
        })
    }

    const stepPendingActive = status === "pending" || status === "approved"
    const stepApprovedActive = status === "approved"

    return (
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8 py-12">

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cyan-400/15 pb-6">
                <div className="space-y-2">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8]">
                        EventHub Account Access
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F4F7FF]">
                        Choose your EventHub access
                    </h1>
                    <p className="text-sm text-[#94A3B8]">
                        Welcome, <span className="text-[#F4F7FF] font-medium">{user?.name}</span>. Choose how you want to use EventHub.
                    </p>
                </div>

                {syncingProfile && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#0E1424]/85 px-3 py-1 font-mono text-[11px] text-[#38BDF8]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
                        <span>Syncing profile…</span>
                    </span>
                )}
            </div>

            {error && (
                <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
                    {error}
                </p>
            )}

            {isAdmin ? (
                <section className="slate-panel rounded-xl space-y-4 p-8 max-w-lg">
                    <div className="w-10 h-10 rounded-lg bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center text-[#3B82F6]">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#F4F7FF]">
                        Administrator Workspace
                    </h2>
                    <p className="text-sm text-[#94A3B8]">
                        Review organizer applications and grant hosting privileges.
                    </p>
                    <Link
                        to="/admin/organizer-applications"
                        className={`${buttonClass} inline-block`}
                    >
                        Open Admin Panel
                    </Link>
                </section>
            ) : (
                <>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <section className="slate-panel rounded-xl flex flex-col space-y-4 p-6">
                            <div className="w-10 h-10 rounded-lg bg-[#38BDF8]/12 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                            <div className="flex-1 space-y-1.5">
                                <h2 className="text-xl font-bold tracking-tight text-[#F4F7FF]">
                                    Student
                                </h2>
                                <p className="text-sm leading-relaxed text-[#94A3B8]">
                                    Explore upcoming campus events, reserve your passes and participate in activities.
                                </p>
                            </div>
                            <button
                                disabled={busy}
                                onClick={() => enter("student")}
                                className={secondaryClass}
                            >
                                Continue as Student
                            </button>
                        </section>

                        <section className="slate-panel rounded-xl flex flex-col space-y-4 p-6">
                            <div className="w-10 h-10 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30 flex items-center justify-center text-[#A5B4FC]">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div className="flex-1 space-y-1.5">
                                <h2 className="text-xl font-bold tracking-tight text-[#F4F7FF]">
                                    Organizer
                                </h2>
                                <p className="text-sm leading-relaxed text-[#94A3B8]">
                                    Host campus events, manage attendees and access organizer analytics after administrator approval.
                                </p>
                            </div>

                            {status === "approved" ? (
                                <button
                                    disabled={busy}
                                    onClick={() => enter("organizer")}
                                    className={buttonClass}
                                >
                                    Enter Organizer Mode
                                </button>
                            ) : status === "pending" ? (
                                <div className="flex items-center justify-center gap-2 rounded-lg border border-[#6366F1]/35 bg-[#6366F1]/15 px-4 py-2.5 text-sm font-medium text-[#A5B4FC]">
                                    <Clock className="h-4 w-4" />
                                    Application Pending
                                </div>
                            ) : (
                                <button
                                    disabled={busy}
                                    onClick={() => setShowForm(true)}
                                    className={buttonClass}
                                >
                                    {status === "rejected"
                                        ? "Apply Again"
                                        : "Apply as Organizer"}
                                </button>
                            )}
                        </section>
                    </div>

                    {/* Status Transition Stepper (Pending -> Approved -> Live) */}
                    {status !== "none" && (
                        <section className="slate-panel rounded-xl space-y-5 p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    {status === "approved" ? (
                                        <CheckCircle2 className="h-5 w-5 text-[#38BDF8]" />
                                    ) : status === "rejected" ? (
                                        <XCircle className="h-5 w-5 text-rose-400" />
                                    ) : (
                                        <Clock className="h-5 w-5 text-[#A5B4FC]" />
                                    )}
                                    <h2 className="text-base font-bold text-[#F4F7FF]">
                                        Application Status:{" "}
                                        <span className={`capitalize px-2.5 py-0.5 rounded-full text-xs font-mono ${
                                            status === "approved"
                                                ? "bg-[#38BDF8]/12 border border-[#38BDF8]/35 text-[#38BDF8]"
                                                : status === "rejected"
                                                    ? "bg-rose-500/15 border border-rose-500/35 text-rose-300"
                                                    : "bg-[#6366F1]/15 border border-[#6366F1]/35 text-[#A5B4FC]"
                                        }`}>
                                            {status}
                                        </span>
                                    </h2>
                                </div>

                                <button
                                    disabled={busy}
                                    className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/20 bg-[#070912]/80 px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F4F7FF] hover:border-cyan-400/50 cursor-pointer"
                                    onClick={() => run(refreshUser)}
                                >
                                    <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
                                    Refresh Status
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-1 text-xs font-mono">
                                <div className={`p-3 rounded-lg border transition-all ${
                                    stepPendingActive ? "border-[#3B82F6]/55 bg-[#2563EB]/15 text-[#F4F7FF] shadow-[0_0_16px_rgba(37,99,235,0.2)]" : "border-cyan-400/15 bg-[#070912]/70 text-[#94A3B8]"
                                }`}>
                                    01 · PENDING
                                </div>
                                <div className={`p-3 rounded-lg border transition-all ${
                                    stepApprovedActive
                                        ? "border-cyan-400/55 bg-[#06B6D4]/15 text-[#38BDF8] shadow-[0_0_16px_rgba(6,182,212,0.2)]"
                                        : status === "pending"
                                            ? "border-[#6366F1]/45 bg-[#6366F1]/12 text-[#A5B4FC]"
                                            : "border-cyan-400/15 bg-[#070912]/70 text-[#94A3B8]"
                                }`}>
                                    02 · {status === "rejected" ? "REJECTED" : "APPROVED"}
                                </div>
                                <div className={`p-3 rounded-lg border transition-all ${
                                    stepApprovedActive ? "border-cyan-400/55 bg-[#06B6D4]/15 text-[#38BDF8] shadow-[0_0_16px_rgba(6,182,212,0.2)]" : "border-cyan-400/15 bg-[#070912]/70 text-[#94A3B8]"
                                }`}>
                                    03 · LIVE
                                </div>
                            </div>

                            {application?.organization && (
                                <p className="text-sm text-[#94A3B8]">
                                    Organization: <span className="text-[#F4F7FF] font-medium">{application.organization}</span>
                                </p>
                            )}

                            {application?.reviewNote && (
                                <p className="text-sm text-[#94A3B8]">
                                    Admin note: <span className="text-[#F4F7FF]">{application.reviewNote}</span>
                                </p>
                            )}
                        </section>
                    )}

                    {/* Organizer Application Form */}
                    {showForm && ["none", "rejected"].includes(status) && (
                        <form
                            onSubmit={apply}
                            className="slate-panel rounded-xl max-w-2xl space-y-5 p-6 sm:p-8"
                        >
                            <div className="space-y-1">
                                <span className="font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
                                    Organizer Onboarding
                                </span>
                                <h2 className="text-2xl font-bold tracking-tight text-[#F4F7FF]">
                                    Organizer Application
                                </h2>
                                <p className="text-sm text-[#94A3B8]">
                                    Tell us about yourself and your campus organization.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <label className="block space-y-1.5">
                                    <span className="block text-xs font-medium text-[#94A3B8]">
                                        Applicant Name
                                    </span>
                                    <input
                                        value={user?.name || ""}
                                        readOnly
                                        className={`${fieldClass} opacity-65`}
                                    />
                                </label>

                                <label className="block space-y-1.5">
                                    <span className="block text-xs font-medium text-[#94A3B8]">
                                        Email Address
                                    </span>
                                    <input
                                        value={user?.email || ""}
                                        readOnly
                                        className={`${fieldClass} opacity-65`}
                                    />
                                </label>
                            </div>

                            <label className="block space-y-1.5">
                                <span className="block text-xs font-medium text-[#F4F7FF]">
                                    College, Club or Society
                                </span>
                                <input
                                    className={fieldClass}
                                    value={organization}
                                    onChange={e => setOrganization(e.target.value)}
                                    placeholder="e.g. Technical Society"
                                    minLength={2}
                                    maxLength={120}
                                    required
                                />
                            </label>

                            <label className="block space-y-1.5">
                                <span className="block text-xs font-medium text-[#F4F7FF]">
                                    Why do you want to become an organizer?
                                </span>
                                <textarea
                                    className={fieldClass}
                                    rows={4}
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                    placeholder="Explain the events you want to organize..."
                                    minLength={20}
                                    maxLength={1000}
                                    required
                                />
                            </label>

                            <p className="text-xs leading-relaxed text-[#94A3B8]">
                                Your application will be reviewed by an administrator. You can continue using EventHub as a student while your request is pending.
                            </p>

                            <button
                                className={`${buttonClass} inline-flex items-center justify-center gap-2`}
                                disabled={busy}
                                type="submit"
                            >
                                {busy || actionState === "pending" ? (
                                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                                ) : actionState === "submitted" ? (
                                    <CheckCircle2 className="h-4 w-4 text-[#38BDF8]" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                                {busy ? "Submitting..." : actionState === "submitted" ? "Application Submitted" : "Submit Application"}
                            </button>
                        </form>
                    )}
                </>
            )}
        </div>
    )
}
