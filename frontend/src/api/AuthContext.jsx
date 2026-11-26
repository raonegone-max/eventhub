
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react"

import api, {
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

    useEffect(() => {

        async function checkSession() {

            try {

                const response = await api.get("/auth/me")

                setUser(response.data.user)

            } catch (err) {

                setUser(null)

            } finally {

                setLoading(false)

            }

        }

        checkSession()

    }, [])

    async function login(credentials) {

        const data = await apiLogin(credentials)

        if (data?.user) {

            setUser(data.user)

            return true

        }

        return false

    }

    async function register(details) {

        const data = await apiRegister(details)

        if (data?.user) {

            setUser(data.user)

            return true

        }

        return false

    }

    async function loginWithGoogle(credential, role) {

        const data = await apiGoogleAuth(
            credential,
            role
        )

        if (data?.user) {

            setUser(data.user)

            return true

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

    async function refreshUser() {

        const response = await api.get("/auth/me")

        setUser(response.data.user)

        return response.data.user

    }

    async function logout() {

        await apiLogout()

        setUser(null)

    }

    const value = {

        user,

        loading,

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
