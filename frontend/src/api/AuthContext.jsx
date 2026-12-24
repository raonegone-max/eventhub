
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react"

import api, {
    requestWithRetry,
    login as apiLogin,
    register as apiRegister,
    logout as apiLogout,
    googleAuth as apiGoogleAuth,
    switchRole as apiSwitchRole
} from "./axios"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [sessionError, setSessionError] = useState("")
    const [authError, setAuthError] = useState("")

    const checkSession = useCallback(async ({ silent = false } = {}) => {
        if (!silent) {
            setLoading(true)
        }
        setSessionError("")

        try {
            const response = await requestWithRetry(() => api.get("/auth/me"), 2)
            setUser(response.data.user)
            return response.data.user
        } catch (err) {
            const status = err.response?.status
            if (status === 401 || status === 403) {
                setUser(null)
                return null
            }

            if (err.code === "ECONNABORTED") {
                setSessionError("Session check timed out. Retry to reconnect.")
            } else if (status === 429 || status === 503) {
                setSessionError("Server is temporarily busy. Please retry.")
            } else if (!err.response) {
                setSessionError("Unable to reach authentication server.")
            } else {
                setUser(null)
            }
            return null
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        checkSession()
    }, [checkSession])

    const clearAuthError = useCallback(() => setAuthError(""), [])

    async function login(credentials) {
        setAuthError("")
        const data = await apiLogin(credentials)

        if (data?.user) {
            setUser(data.user)
            setSessionError("")
            return true
        }

        if (data?.message) {
            setAuthError(data.message)
        }
        return false
    }

    async function register(details) {
        setAuthError("")
        const data = await apiRegister(details)

        if (data?.user) {
            setUser(data.user)
            setSessionError("")
            return true
        }

        if (data?.message) {
            setAuthError(data.message)
        }
        return false
    }

    async function loginWithGoogle(credential, role) {
        setAuthError("")
        const data = await apiGoogleAuth(
            credential,
            role
        )

        if (data?.user) {
            setUser(data.user)
            setSessionError("")
            return true
        }

        if (data?.message) {
            setAuthError(data.message)
        }
        return false
    }

    async function switchRole(role) {
        const data = await apiSwitchRole(role)

        if (data?.user) {
            setUser(data.user)
            return true
        }

        return false
    }

    const refreshUser = useCallback(async () => {
        const response = await requestWithRetry(() => api.get("/auth/me"), 1)
        setUser(response.data.user)
        setSessionError("")
        return response.data.user
    }, [])

    async function logout() {
        await apiLogout()
        setUser(null)
        setSessionError("")
        setAuthError("")
    }

    const value = {
        user,
        loading,
        sessionError,
        authError,
        clearAuthError,
        retrySession: () => checkSession(),
        isLoggedIn: !!user,
        isOrganizer: user?.role === "organizer",
        isAdmin: user?.role === "admin",
        refreshUser,
        login,
        register,
        loginWithGoogle,
        switchRole,
        logout
    }

    return (

        <AuthContext.Provider value={value}>

            {children}

        </AuthContext.Provider>

    )

}

export function useAuth() {

    const context = useContext(AuthContext)

    if (!context) {

        throw new Error(
            "useAuth must be used inside an AuthProvider"
        )

    }

    return context

}
