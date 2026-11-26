
import { useState } from "react"

import {
    useNavigate,
    useLocation,
    Link
} from "react-router-dom"

import { GoogleLogin } from "@react-oauth/google"

import { useAuth } from "../api/AuthContext"

import {
    Ticket,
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

    const destination =
        location.state?.from?.pathname || "/events"

    async function handleSubmit(e) {

        e.preventDefault()

        setError("")

        setSubmitting(true)

        try {

            const success = await login({
                email,
                password
            })

            if (success) {

                navigate("/account-access", {

                    replace: true,

                    state: {
                        destination
                    }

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

                    state: {
                        destination
                    }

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
        "w-full rounded-xl border border-white/10 bg-[#06080e] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-amber-400"

    return (

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">

            <div className="neon-card neon-glow-amber w-full max-w-md space-y-6 p-8 sm:p-10">

                <div className="space-y-2 text-center">

                    <Link

                        to="/"

                        className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950"

                    >

                        <Ticket className="h-6 w-6" />

                    </Link>

                    <h1 className="text-3xl font-extrabold text-white">

                        Welcome Back

                    </h1>

                    <p className="text-sm text-slate-400">

                        Sign in to your EventHub account.

                    </p>

                </div>

                {error && (

                    <div role="alert" className="flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">

                        <AlertCircle className="h-5 w-5 shrink-0" />

                        {error}

                    </div>

                )}

                <form

                    onSubmit={handleSubmit}

                    className="space-y-4"

                >

                    <div>

                        <label

                            htmlFor="email"

                            className="mb-2 block text-xs font-semibold uppercase text-slate-300"

                        >

                            Email address

                        </label>

                        <div className="relative">

                            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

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

                            className="mb-2 block text-xs font-semibold uppercase text-slate-300"

                        >

                            Password

                        </label>

                        <div className="relative">

                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                            <input

                                id="password"

                                type={showPassword ? "text" : "password"}

                                value={password}

                                onChange={e => setPassword(e.target.value)}

                                placeholder="Enter password"

                                className={`${inputClass} pr-12`}

                                required

                            />

                            <button

                                type="button"

                                aria-label="Toggle password visibility"

                                onClick={() => setShowPassword(!showPassword)}

                                className="absolute right-3 top-3 text-slate-400"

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

                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 font-bold text-slate-950 disabled:opacity-50"

                    >

                        <LogIn className="h-4 w-4" />

                        {submitting ? "Signing in..." : "Sign In"}

                    </button>

                </form>

                <div className="flex items-center gap-3">

                    <div className="h-px flex-1 bg-white/10" />

                    <span className="text-xs text-slate-500">

                        OR CONTINUE WITH

                    </span>

                    <div className="h-px flex-1 bg-white/10" />

                </div>

                <div className="flex justify-center">

                    <GoogleLogin

                        onSuccess={handleGoogleSuccess}

                        onError={() => setError("Google sign-in failed.")}

                        theme="filled_black"

                        shape="rectangular"

                    />

                </div>

                <p className="text-center text-sm text-slate-400">

                    Don't have an account?{" "}

                    <Link

                        to="/register"

                        className="font-semibold text-amber-400"

                    >

                        Register

                    </Link>

                </p>

            </div>

        </div>

    )

}
