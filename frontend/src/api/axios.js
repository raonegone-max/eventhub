
import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
    timeout: 12000
})

const TRANSIENT_STATUSES = new Set([429, 502, 503, 504])

function waitMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function requestWithRetry(fn, maxRetries = 2) {
    let attempt = 0
    while (true) {
        try {
            return await fn()
        } catch (err) {
            const status = err.response?.status
            const isTimeout = err.code === "ECONNABORTED" || !err.response
            const canRetry = attempt < maxRetries && (TRANSIENT_STATUSES.has(status) || isTimeout)
            if (!canRetry) {
                throw err
            }
            const retryAfterHeader = Number(err.response?.headers?.["retry-after"])
            const delay = !Number.isNaN(retryAfterHeader) && retryAfterHeader > 0
                ? Math.min(retryAfterHeader * 1000, 3000)
                : 450 * (attempt + 1)
            attempt += 1
            await waitMs(delay)
        }
    }
}

function formatRequestError(err, fallbackMessage) {
    if (err.response?.data && typeof err.response.data === "object") {
        return {
            ...err.response.data,
            _status: err.response.status
        }
    }
    const isTimeout = err.code === "ECONNABORTED"
    return {
        message: isTimeout
            ? "Request timed out. Please retry."
            : fallbackMessage || "Network error. Please check your connection.",
        _transient: true,
        _timeout: isTimeout
    }
}

export async function register({ name, email, password, role }) {
    try {
        const response = await requestWithRetry(() =>
            api.post('/auth/register', {
                name, email, password, role
            }), 1
        )

        return response.data
    } catch (err) {
        console.log(err)
        return formatRequestError(err, "Unable to create account right now.")
    }
}

export async function login({ email, password }) {
    try {
        const response = await requestWithRetry(() =>
            api.post("/auth/login", {
                email, password
            }), 1
        )

        return response.data
    } catch (err) {
        console.log(err)
        return formatRequestError(err, "Unable to sign in right now.")
    }
}

export async function logout() {
    try {
        const response = await api.post("/auth/logout")
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function getEvents() {
    try {
        const response = await requestWithRetry(() => api.get("/events"), 2)
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function getEventById(id) {
    try {
        const response = await api.get(`/events/${id}`)
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function createRSVP(eventId) {
    try {
        const response = await api.post("/rsvp", { eventId })
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

// CREATE EVENT WITH OPTIONAL BANNER
export async function createEvent({
    title,
    description,
    date,
    location,
    capacity,
    banner
}) {
    try {
        const formData = new FormData()

        formData.append('title', title)
        formData.append('description', description)
        formData.append('date', date)
        formData.append('location', location)
        formData.append('capacity', capacity ?? '')

        if (banner) {
            formData.append('banner', banner)
        }

        const response = await api.post(
            "/events",
            formData
        )

        return response.data

    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function getOrganizerDashboard() {
    try {
        const response = await api.get("/events/dashboard")
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function getMyEvents() {
    try {
        const response = await api.get("/events/mine")
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function getMyRSVPs() {
    try {
        const response = await api.get("/rsvp/my")
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function cancelRSVP(eventId) {
    try {
        const response = await api.delete(`/rsvp/${eventId}`)
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

// UPDATE EVENT WITH OPTIONAL BANNER REPLACEMENT / REMOVAL
export async function updateEvent(id, {
    title,
    description,
    date,
    location,
    capacity,
    banner,
    removeBanner
}) {
    try {
        const formData = new FormData()

        formData.append('title', title)
        formData.append('description', description)
        formData.append('date', date)
        formData.append('location', location)
        formData.append('capacity', capacity ?? '')

        if (banner) {
            formData.append('banner', banner)
        }

        if (removeBanner) {
            formData.append('removeBanner', 'true')
        }

        const response = await api.put(
            `/events/${id}`,
            formData
        )

        return response.data

    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function deleteEvent(id) {
    try {
        const response = await api.delete(`/events/${id}`)
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function checkInAttendee(rsvpId) {
    try {
        const response = await api.post(`/rsvp/checkin/${rsvpId}`)
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function googleAuth(credential, role) {
    try {
        const response = await requestWithRetry(() =>
            api.post("/auth/google", {
                credential,
                role
            }), 1
        )

        return response.data
    } catch (err) {
        console.log(err)
        return formatRequestError(err, "Google authentication failed.")
    }
}

export async function switchRole(role) {
    try {
        const response = await api.patch("/auth/role", { role })
        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export default api
