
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
    Send
} from "lucide-react"

const buttonClass =
    "w-full rounded-xl bg-amber-500 px-4 py-3 font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"

const secondaryClass =
    "w-full rounded-xl border border-white/15 px-4 py-3 font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50"

const fieldClass =
    "w-full rounded-xl border border-white/15 bg-[#06080e] p-3 text-white outline-none focus:border-amber-400"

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

    const [error, setError] = useState("")

    const [showForm, setShowForm] = useState(
        Boolean(location.state?.apply)
    )

    const status = user?.organizerStatus || "none"

    const application = user?.organizerApplication

    useEffect(() => {

        refreshUser().catch(() => {

            setError("Could not refresh account status.")

        })

    }, [])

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

            const destination =
                location.state?.destination

            navigate(

                role === "organizer"

                    ? "/organizer-dashboard"

                    : destination === "/my-rsvps"

                        ? "/my-rsvps"

                        : "/events",

                {
                    replace: true
                }

            )

        })

    }

    function apply(e) {

        e.preventDefault()

        return run(async () => {

            await api.post(

                "/auth/organizer-application",

                {
                    organization,
                    reason
                }

            )

            await refreshUser()

            setShowForm(false)

        })

    }

    return (

        <div className="mx-auto max-w-4xl space-y-8 px-4 py-12">

            <div className="space-y-3 text-center">

                <p className="font-mono text-xs tracking-widest text-amber-400">

                    EVENTHUB ACCOUNT ACCESS

                </p>

                <h1 className="text-3xl font-extrabold text-white sm:text-4xl">

                    Choose your EventHub access

                </h1>

                <p className="text-slate-400">

                    Welcome, {user?.name}. Choose how you want to use EventHub.

                </p>

            </div>

            {error && (

                <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">

                    {error}

                </p>

            )}

            {isAdmin ? (

                <section className="neon-card space-y-4 p-8 text-center">

                    <ShieldCheck className="mx-auto h-12 w-12 text-amber-400" />

                    <h2 className="text-2xl font-bold">

                        Administrator Workspace

                    </h2>

                    <p className="text-slate-400">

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

                    <div className="grid gap-4 sm:grid-cols-2">

                        <section className="neon-card flex flex-col space-y-4 p-6">

                            <GraduationCap className="h-12 w-12 text-blue-400" />

                            <h2 className="text-2xl font-bold">

                                Student

                            </h2>

                            <p className="flex-1 text-sm leading-relaxed text-slate-400">

                                Explore upcoming campus events, reserve your
                                passes and participate in activities.

                            </p>

                            <button

                                disabled={busy}

                                onClick={() => enter("student")}

                                className={secondaryClass}

                            >

                                Continue as Student

                            </button>

                        </section>

                        <section className="neon-card flex flex-col space-y-4 p-6">

                            <ShieldCheck className="h-12 w-12 text-amber-400" />

                            <h2 className="text-2xl font-bold">

                                Organizer

                            </h2>

                            <p className="flex-1 text-sm leading-relaxed text-slate-400">

                                Host campus events, manage attendees and access
                                organizer analytics after administrator approval.

                            </p>

                            {status === "approved" ? (

                                <button

                                    disabled={busy}

                                    onClick={() => enter("organizer")}

                                    className={buttonClass}

                                >

                                    Enter Organizer Mode

                                </button>

                            ) : status === "pending" ? (

                                <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-300">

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

                                        : "Apply as Organizer"

                                    }

                                </button>

                            )}

                        </section>

                    </div>

                    {status !== "none" && (

                        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0c101a] p-6">

                            <div className="flex items-center gap-3">

                                {status === "approved" ? (

                                    <CheckCircle2 className="h-6 w-6 text-emerald-400" />

                                ) : status === "rejected" ? (

                                    <XCircle className="h-6 w-6 text-rose-400" />

                                ) : (

                                    <Clock className="h-6 w-6 text-amber-400" />

                                )}

                                <h2 className="font-bold">

                                    Application Status:{" "}

                                    <span className="capitalize text-amber-300">

                                        {status}

                                    </span>

                                </h2>

                            </div>

                            {application?.organization && (

                                <p className="text-sm text-slate-300">

                                    Organization: {application.organization}

                                </p>

                            )}

                            {application?.reviewNote && (

                                <p className="text-sm text-slate-300">

                                    Admin note: {application.reviewNote}

                                </p>

                            )}

                            <button

                                disabled={busy}

                                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"

                                onClick={() => run(refreshUser)}

                            >

                                <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />

                                Refresh Status

                            </button>

                        </section>

                    )}

                    {showForm && ["none", "rejected"].includes(status) && (

                        <form

                            onSubmit={apply}

                            className="neon-card space-y-5 p-6 sm:p-8"

                        >

                            <h2 className="text-2xl font-bold">

                                Organizer Application

                            </h2>

                            <p className="text-sm text-slate-400">

                                Tell us about yourself and your organization.

                            </p>

                            <label className="block space-y-2">

                                <span className="text-sm font-semibold">

                                    Applicant Name

                                </span>

                                <input

                                    value={user?.name || ""}

                                    readOnly

                                    className={`${fieldClass} opacity-60`}

                                />

                            </label>

                            <label className="block space-y-2">

                                <span className="text-sm font-semibold">

                                    Email Address

                                </span>

                                <input

                                    value={user?.email || ""}

                                    readOnly

                                    className={`${fieldClass} opacity-60`}

                                />

                            </label>

                            <label className="block space-y-2">

                                <span className="text-sm font-semibold">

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

                            <label className="block space-y-2">

                                <span className="text-sm font-semibold">

                                    Why do you want to become an organizer?

                                </span>

                                <textarea

                                    className={fieldClass}

                                    rows={5}

                                    value={reason}

                                    onChange={e => setReason(e.target.value)}

                                    placeholder="Explain the events you want to organize..."

                                    minLength={20}

                                    maxLength={1000}

                                    required

                                />

                            </label>

                            <p className="text-xs leading-relaxed text-slate-400">

                                Your application will be reviewed by an
                                administrator. You can continue using EventHub
                                as a student while your request is pending.

                            </p>

                            <button

                                className={`${buttonClass} flex items-center justify-center gap-2`}

                                disabled={busy}

                                type="submit"

                            >

                                <Send className="h-4 w-4" />

                                {busy ? "Submitting..." : "Submit Application"}

                            </button>

                        </form>

                    )}

                </>

            )}

        </div>

    )

}
