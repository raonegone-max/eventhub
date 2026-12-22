
import { Routes, Route } from "react-router-dom"

import Navbar from "./components/Navbar"
import Footer from "./components/Footer"

import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import EventsList from "./pages/Eventslist"
import EventDetail from "./pages/EventDetail"
import CreateEvent from "./pages/CreateEvent"
import EditEvent from "./pages/EditEvent"
import MyEvents from "./pages/Myevents"
import OrganizerDashboard from "./pages/OrganizerDashboard"
import MyRSVPs from "./pages/Myrsvps"
import CheckIn from "./pages/Checkin"

import AccountAccess from "./pages/AccountAccess"
import AdminApplications from "./pages/AdminApplications"

import ProtectedRoute from "./api/ProtectedRoute"
import { ScrollProgressBar } from "./utils/motion"

export default function App() {

    return (

        <div className="relative min-h-screen flex flex-col bg-[#070912] bg-subtle-grid text-[#F4F7FF] font-sans selection:bg-[#2563EB] selection:text-[#F4F7FF]">
            {/* Ambient studio dust/grain texture overlay */}
            <div aria-hidden="true" className="studio-grain pointer-events-none fixed inset-0 z-0 opacity-[0.04]" />

            <ScrollProgressBar />
            <Navbar />

            <main className="relative z-10 flex-1 w-full">

                <Routes>

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/account-access"
                        element={
                            <ProtectedRoute>
                                <AccountAccess />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/organizer-applications"
                        element={
                            <ProtectedRoute requireAdmin>
                                <AdminApplications />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/events"
                        element={<EventsList />}
                    />

                    <Route
                        path="/events/:id"
                        element={<EventDetail />}
                    />

                    <Route
                        path="/events/create"
                        element={
                            <ProtectedRoute requireOrganizer>
                                <CreateEvent />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/events/:id/edit"
                        element={
                            <ProtectedRoute requireOrganizer>
                                <EditEvent />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/organizer-dashboard"
                        element={
                            <ProtectedRoute requireOrganizer>
                                <OrganizerDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/my-events"
                        element={
                            <ProtectedRoute requireOrganizer>
                                <MyEvents />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/my-rsvps"
                        element={
                            <ProtectedRoute>
                                <MyRSVPs />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/events/:id/checkin"
                        element={
                            <ProtectedRoute requireOrganizer>
                                <CheckIn />
                            </ProtectedRoute>
                        }
                    />

                </Routes>

            </main>

            <Footer />

        </div>

    )

}
