import { Navigate, Link, useLocation } from "react-router-dom"
import { RefreshCw, ShieldAlert } from "lucide-react"
import { useAuth } from "./AuthContext"

// wrap any route element in this to require login (and optionally a specific role)
// usage: <Route path="/my-events" element={<ProtectedRoute requireOrganizer><MyEvents /></ProtectedRoute>} />
function ProtectedRoute({ children, requireOrganizer = false }) {
    const { isLoggedIn, isOrganizer, loading, sessionError, retrySession } = useAuth()
    const location = useLocation()

    // Show a themed midnight-blue skeleton status panel instead of an unstyled wait/blank screen
    if (loading) {
        return (
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
                <div className="slate-panel rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between gap-4 border-b border-cyan-400/15 pb-5">
                        <div className="space-y-2 flex-1">
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#070912]/80 px-3 py-1 font-mono text-[11px] text-[#38BDF8]">
                                <span className="h-2 w-2 rounded-full bg-[#06B6D4] animate-pulse motion-reduce:animate-none" />
                                <span>VERIFYING SESSION</span>
                            </div>
                            <div className="h-6 w-56 rounded-md bg-slate-700/35 animate-pulse motion-reduce:animate-none" />
                        </div>
                        <div className="h-9 w-28 rounded-lg bg-slate-700/30 animate-pulse motion-reduce:animate-none" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="h-24 rounded-xl bg-[#070912]/65 border border-cyan-400/10 animate-pulse motion-reduce:animate-none" />
                        <div className="h-24 rounded-xl bg-[#070912]/65 border border-cyan-400/10 animate-pulse motion-reduce:animate-none" />
                        <div className="h-24 rounded-xl bg-[#070912]/65 border border-cyan-400/10 animate-pulse motion-reduce:animate-none" />
                    </div>
                </div>
            </div>
        )
    }

    if (!isLoggedIn && sessionError) {
        return (
            <div className="mx-auto max-w-md px-4 py-16">
                <div className="slate-panel rounded-2xl p-7 text-center space-y-4">
                    <div className="mx-auto w-11 h-11 rounded-xl bg-[#2563EB]/15 border border-cyan-400/30 flex items-center justify-center text-[#38BDF8]">
                        <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                        <h2 className="text-lg font-bold tracking-tight text-[#F4F7FF]">
                            Session Check Stalled
                        </h2>
                        <p className="text-sm text-[#94A3B8]">
                            {sessionError}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={retrySession}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-[#F4F7FF] transition-colors cursor-pointer"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry Session</span>
                        </button>
                        <Link
                            to="/login"
                            state={{ from: location }}
                            className="inline-flex items-center rounded-lg border border-cyan-400/20 bg-[#070912]/80 px-4 py-2 text-xs font-medium text-[#F4F7FF] hover:border-cyan-400/50 transition-colors"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    if (!isLoggedIn) {
        // 'state' carries WHERE they were trying to go, so Login can send them
        // back afterwards instead of always dropping them on the home page
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (requireOrganizer && !isOrganizer) {
        return <Navigate to="/" replace />
    }

    return children
}

export default ProtectedRoute