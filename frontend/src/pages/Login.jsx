import { useState } from "react"

import {
    useNavigate,
    useLocation,
    Link
} from "react-router-dom"

import { GoogleLogin } from "@react-oauth/google"

import { useAuth } from "../api/AuthContext"

import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    AlertCircle
} from "lucide-react"

export default function Login() {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const { login, loginWithGoogle } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const destination = location.state?.from?.pathname || "/events"

    async function handleSubmit(e) {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            const success = await login({ email, password })

            if (success) {
                navigate("/account-access", {
                    replace: true,
                    state: { destination }
                })
            } else {
                setError("Invalid email or password.")
            }
        } catch (err) {
            setError("Something went wrong during sign in.")
        } finally {
            setSubmitting(false)
        }
    }

    async function handleGoogleSuccess(response) {
        setError("")
        setSubmitting(true)

        try {
            const success = await loginWithGoogle(
                response.credential,
                "student"
            )

            if (success) {
                navigate("/account-access", {
                    replace: true,
                    state: { destination }
                })
            } else {
                setError("Google sign-in failed.")
            }
        } catch (err) {
            setError("Google sign-in failed.")
        } finally {
            setSubmitting(false)
        }
    }

    const inputClass =
        "w-full rounded-lg border border-slate-400/16 bg-[#080C16] py-2.5 pl-10 pr-4 text-sm text-[#F4F7FF] placeholder-[#94A3B8] outline-none focus:border-[#3B82F6] transition-colors"

    return (
        <div className="mx-auto max-w-md px-4 py-14">
            <div className="slate-panel space-y-6 rounded-2xl p-8">

                <div className="space-y-2 text-center">
                    <Link
                        to="/"
                        className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#080C16] border border-slate-400/16"
                    >
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M5 5l6 6M19 5l-6 6M5 19l6-6M19 19l-6-6" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
                            <circle cx="5" cy="5" r="2.2" fill="#38BDF8" />
                            <circle cx="19" cy="5" r="2.2" fill="#3B82F6" />
                            <circle cx="5" cy="19" r="2.2" fill="#3B82F6" />
                            <circle cx="19" cy="19" r="2.2" fill="#38BDF8" />
                            <circle cx="12" cy="12" r="2" fill="#F4F7FF" />
                        </svg>
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F7FF]">
                        Welcome Back
                    </h1>
                    <p className="text-sm text-[#94A3B8]">
                        Sign in to your EventHub account.
                    </p>
                </div>

                {error && (
                    <div role="alert" className="flex gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block font-mono text-xs font-semibold uppercase text-[#94A3B8]"
                        >
                            Email address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className={inputClass}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1.5 block font-mono text-xs font-semibold uppercase text-[#94A3B8]"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className={`${inputClass} pr-10`}
                                required
                            />
                            <button
                                type="button"
                                aria-label="Toggle password visibility"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3.5 top-3 text-[#94A3B8] hover:text-[#F4F7FF] cursor-pointer"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] py-2.5 text-sm font-semibold text-[#F4F7FF] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                        <LogIn className="h-4 w-4" />
                        {submitting ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-400/16" />
                    <span className="font-mono text-[11px] text-[#94A3B8]">OR CONTINUE WITH</span>
                    <div className="h-px flex-1 bg-slate-400/16" />
                </div>

                <div className="flex justify-center">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError("Google sign-in failed.")}
                        theme="filled_black"
                        shape="rectangular"
                    />
                </div>

                <p className="text-center text-xs text-[#94A3B8]">
                    Don't have an account?{" "}
                    <Link to="/register" className="font-semibold text-[#38BDF8] hover:underline">
                        Register
                    </Link>
                </p>

            </div>
        </div>
    )
}
