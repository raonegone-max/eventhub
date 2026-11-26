
import { useState } from "react"

import {
    useNavigate,
    Link
} from "react-router-dom"

import { GoogleLogin } from "@react-oauth/google"

import { useAuth } from "../api/AuthContext"

import {
    Ticket,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    UserPlus,
    GraduationCap,
    ShieldCheck
} from "lucide-react"

export default function Register() {

    const [name, setName] = useState("")

    const [email, setEmail] = useState("")

    const [password, setPassword] = useState("")

    const [role, setRole] = useState("student")

    const [showPassword, setShowPassword] = useState(false)

    const [error, setError] = useState("")

    const [submitting, setSubmitting] = useState(false)

    const { register, loginWithGoogle } = useAuth()

    const navigate = useNavigate()

    async function handleSubmit(e) {

        e.preventDefault()

        setError("")

        setSubmitting(true)

        try {

            const success = await register({

                name,

                email,

                password,

                role: "student"

            })

            if (success) {

                navigate("/account-access", {

                    replace: true,

                    state: {

                        apply: role === "organizer"

                    }

                })

            } else {

                setError("Registration failed. Check your details or use another email.")

            }

        } catch (err) {

            setError("Something went wrong during registration.")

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

                        apply: role === "organizer"

                    }

                })

            } else {

                setError("Google sign-up failed.")

            }

        } catch (err) {

            setError("Google sign-up failed.")

        } finally {

            setSubmitting(false)

        }

    }

    const inputClass =
        "w-full rounded-xl border border-white/10 bg-[#06080e] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-amber-400"

    return (

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">

            <div className="neon-card neon-glow-amber w-full max-w-lg space-y-6 p-8 sm:p-10">

                <div className="space-y-2 text-center">

                    <Link

                        to="/"

                        className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950"

                    >

                        <Ticket className="h-6 w-6" />

                    </Link>

                    <h1 className="text-3xl font-extrabold text-white">

                        Join EventHub

                    </h1>

                    <p className="text-sm text-slate-400">

                        Create your campus profile.

                    </p>

                </div>

                {error && (

                    <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">

                        {error}

                    </p>

                )}

                <form

                    onSubmit={handleSubmit}

                    className="space-y-4"

                >

                    <div>

                        <label htmlFor="name" className="mb-2 block text-xs font-semibold uppercase text-slate-300">

                            Full name

                        </label>

                        <div className="relative">

                            <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                            <input

                                id="name"

                                type="text"

                                value={name}

                                onChange={e => setName(e.target.value)}

                                placeholder="Your name"

                                className={inputClass}

                                required

                            />

                        </div>

                    </div>

                    <div>

                        <label htmlFor="email" className="mb-2 block text-xs font-semibold uppercase text-slate-300">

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

                        <label htmlFor="password" className="mb-2 block text-xs font-semibold uppercase text-slate-300">

                            Password

                        </label>

                        <div className="relative">

                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

                            <input

                                id="password"

                                type={showPassword ? "text" : "password"}

                                value={password}

                                onChange={e => setPassword(e.target.value)}

                                placeholder="Create password"

                                minLength={6}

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

                    <div>

                        <p className="mb-3 text-xs font-semibold uppercase text-slate-300">

                            I want to join as

                        </p>

                        <div className="grid grid-cols-2 gap-3">

                            <button

                                type="button"

                                aria-pressed={role === "student"}

                                onClick={() => setRole("student")}

                                className={`rounded-xl border p-4 text-left ${
                                    role === "student"
                                        ? "border-blue-400 bg-blue-400/10"
                                        : "border-white/10"
                                }`}

                            >

                                <GraduationCap className="mb-2 h-6 w-6 text-blue-400" />

                                <p className="font-bold">

                                    Student

                                </p>

                                <p className="mt-1 text-xs text-slate-400">

                                    Explore and attend events

                                </p>

                            </button>

                            <button

                                type="button"

                                aria-pressed={role === "organizer"}

                                onClick={() => setRole("organizer")}

                                className={`rounded-xl border p-4 text-left ${
                                    role === "organizer"
                                        ? "border-amber-400 bg-amber-400/10"
                                        : "border-white/10"
                                }`}

                            >

                                <ShieldCheck className="mb-2 h-6 w-6 text-amber-400" />

                                <p className="font-bold">

                                    Organizer

                                </p>

                                <p className="mt-1 text-xs text-slate-400">

                                    Approval required

                                </p>

                            </button>

                        </div>

                        {role === "organizer" && (

                            <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-xs text-amber-300">

                                Your account will initially be created as a student.
                                You can submit an organizer application after registration.

                            </p>

                        )}

                    </div>

                    <button

                        type="submit"

                        disabled={submitting}

                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 font-bold text-slate-950 disabled:opacity-50"

                    >

                        <UserPlus className="h-4 w-4" />

                        {submitting ? "Creating account..." : "Create Account"}

                    </button>

                </form>

                <div className="flex items-center gap-3">

                    <div className="h-px flex-1 bg-white/10" />

                    <span className="text-xs text-slate-500">

                        OR

                    </span>

                    <div className="h-px flex-1 bg-white/10" />

                </div>

                <div className="flex justify-center">

                    <GoogleLogin

                        onSuccess={handleGoogleSuccess}

                        onError={() => setError("Google sign-up failed.")}

                        theme="filled_black"

                        shape="rectangular"

                    />

                </div>

                <p className="text-center text-sm text-slate-400">

                    Already have an account?{" "}

                    <Link to="/login" className="font-semibold text-amber-400">

                        Sign In

                    </Link>

                </p>

            </div>

        </div>

    )

}
