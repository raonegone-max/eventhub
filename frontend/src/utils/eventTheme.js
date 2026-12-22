// Category detection and iCal export helpers
export const EVENT_CATEGORIES = [
    {
        id: "all",
        label: "ALL GATHERINGS",
        badge: "bg-[#2563EB]/20 text-[#93C5FD] border border-[#3B82F6]/35 shadow-[0_0_12px_rgba(37,99,235,0.2)]",
        scrim: "from-[#172554]/55 via-[#0E1424] to-[#070912]",
        accent: "#2563EB"
    },
    {
        id: "tech",
        label: "TECH & HACKATHONS",
        keywords: ["hackathon", "tech", "code", "coding", "ai", "web", "developer", "cyber", "robotics", "dev", "data", "cloud", "software"],
        badge: "bg-[#06B6D4]/15 text-[#38BDF8] border border-[#06B6D4]/40 shadow-[0_0_14px_rgba(6,182,212,0.22)]",
        scrim: "from-[#0C4A6E]/50 via-[#0E1424] to-[#070912]",
        accent: "#38BDF8"
    },
    {
        id: "cultural",
        label: "MUSIC & ARTS",
        keywords: ["music", "concert", "fest", "cultural", "dance", "dj", "night", "gala", "band", "singing", "drama", "theatre", "art", "comedy"],
        badge: "bg-[#6366F1]/20 text-[#C7D2FE] border border-[#6366F1]/40 shadow-[0_0_14px_rgba(99,102,241,0.22)]",
        scrim: "from-[#312E81]/50 via-[#0E1424] to-[#070912]",
        accent: "#6366F1"
    },
    {
        id: "workshop",
        label: "WORKSHOP",
        keywords: ["workshop", "talk", "seminar", "speaker", "career", "bootcamp", "class", "masterclass", "lecture", "summit", "finance", "design"],
        badge: "bg-[#2563EB]/20 text-[#93C5FD] border border-[#3B82F6]/35 shadow-[0_0_12px_rgba(37,99,235,0.2)]",
        scrim: "from-[#1E3A8A]/50 via-[#0E1424] to-[#070912]",
        accent: "#2563EB"
    },
    {
        id: "sports",
        label: "SPORTS & GAMING",
        keywords: ["sports", "game", "gaming", "esports", "football", "cricket", "tournament", "chess", "badminton", "basketball", "athletics", "fifa", "valorant"],
        badge: "bg-[#06B6D4]/15 text-[#7DD3FC] border border-[#06B6D4]/35 shadow-[0_0_12px_rgba(6,182,212,0.18)]",
        scrim: "from-[#0C4A6E]/50 via-[#0E1424] to-[#070912]",
        accent: "#38BDF8"
    },
    {
        id: "social",
        label: "SOCIAL & CLUBS",
        keywords: ["meetup", "social", "club", "party", "freshers", "gathering", "fair", "orientation", "mixer", "alumni", "society"],
        badge: "bg-[#6366F1]/20 text-[#C7D2FE] border border-[#6366F1]/35 shadow-[0_0_12px_rgba(99,102,241,0.18)]",
        scrim: "from-[#312E81]/50 via-[#0E1424] to-[#070912]",
        accent: "#6366F1"
    }
]

export function getEventCategory(event) {
    if (!event) return EVENT_CATEGORIES[1]
    const text = `${event.title || ""} ${event.description || ""}`.toLowerCase()

    for (let i = 1; i < EVENT_CATEGORIES.length; i++) {
        const cat = EVENT_CATEGORIES[i]
        if (cat.keywords && cat.keywords.some((kw) => text.includes(kw))) {
            return cat
        }
    }

    return EVENT_CATEGORIES[1]
}

// Generate an iCal (.ics) file to download
export function downloadCalendarEvent(event) {
    if (!event) return

    const eventDate = new Date(event.date)
    const isValid = !isNaN(eventDate.getTime())
    const startDate = isValid ? eventDate : new Date()
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000)

    function formatDate(d) {
        return d.toISOString().replace(/-|:|\.\d+/g, '')
    }

    const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//EventHub Campus//NONSGML v1.0//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `SUMMARY:${event.title || "Campus Event"}`,
        `DESCRIPTION:${(event.description || "").replace(/\n/g, "\\n")}`,
        `LOCATION:${event.location || "Campus"}`,
        `DTSTART:${formatDate(startDate)}`,
        `DTEND:${formatDate(endDate)}`,
        `STATUS:CONFIRMED`,
        `URL:${window.location.origin}/events/${event._id || ""}`,
        "END:VEVENT",
        "END:VCALENDAR"
    ].join("\r\n")

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" })
    const link = document.createElement("a")
    link.href = window.URL.createObjectURL(blob)
    link.setAttribute("download", `${(event.title || "event").toLowerCase().replace(/[^a-z0-9]/gi, '_')}.ics`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}
