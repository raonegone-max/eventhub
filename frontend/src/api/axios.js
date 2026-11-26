
import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true
})

export async function register({ name, email, password, role }) {
    try {
        const response = await api.post('/auth/register', {
            name, email, password, role
        })

        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/auth/login", {
            email, password
        })

        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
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
        const response = await api.get("/events")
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
        const response = await api.post("/auth/google", {
            credential,
            role
        })

        return response.data
    } catch (err) {
        console.log(err)
        return err.response?.data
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
