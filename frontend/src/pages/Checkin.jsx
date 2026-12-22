import { useState, useEffect, useRef } from "react"
import { useParams, Link } from "react-router-dom"
import { Html5Qrcode } from "html5-qrcode"
import { checkInAttendee, getEventById } from "../api/axios"
import { ArrowLeft, ScanLine, CheckCircle2, XCircle, Camera } from "lucide-react"

export default function CheckIn() {
    const { id } = useParams()
    const [event, setEvent] = useState(null)
    const [scanning, setScanning] = useState(false)
    const [result, setResult] = useState(null)
    const [processing, setProcessing] = useState(false)
    const scannerRef = useRef(null)
    const containerId = "qr-scanner-region"

    useEffect(() => {
        async function loadEvent() {
            const data = await getEventById(id)
            if (data && data.event) {
                setEvent(data.event)
            }
        }
        loadEvent()

        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => {})
            }
        }
    }, [id])

    async function startScanning() {
        setResult(null)
        setScanning(true)

        const scanner = new Html5Qrcode(containerId)
        scannerRef.current = scanner

        try {
            await scanner.start(
                { facingMode: "environment" },
                { fps: 10, qrbox: 250 },
                async (decodedText) => {
                    await scanner.pause(true)
                    await handleScanResult(decodedText)
                },
                () => {}
            )
        } catch (err) {
            setResult({ success: false, message: "Couldn't access the camera. Check permissions." })
            setScanning(false)
        }
    }

    async function stopScanning() {
        if (scannerRef.current) {
            await scannerRef.current.stop().catch(() => {})
            scannerRef.current.clear()
        }
        setScanning(false)
    }

    async function handleScanResult(rsvpId) {
        setProcessing(true)
        const data = await checkInAttendee(rsvpId)

        if (data && data.attendee) {
            setResult({ success: true, message: data.message })
        } else {
            setResult({ success: false, message: data?.message || "Check-in failed." })
        }

        setProcessing(false)
    }

    async function scanNext() {
        setResult(null)
        if (scannerRef.current) {
            await scannerRef.current.resume()
        }
    }

    return (
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 md:py-14">
            <Link
                to={`/events/${id}`}
                className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#F4F7FF] transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Event</span>
            </Link>

            <div className="mt-6 text-center space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1424] border border-slate-400/16 font-mono text-xs text-[#38BDF8]">
                    <ScanLine className="w-3.5 h-3.5" />
                    <span>DOOR CHECK-IN</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F7FF]">
                    Scan Attendee Pass
                </h1>
                {event && <p className="text-[#94A3B8] text-sm">{event.title}</p>}
            </div>

            <div className="mt-6 slate-panel rounded-2xl p-6 space-y-4">
                <div className="relative rounded-xl overflow-hidden bg-[#080C16] border border-slate-400/16">
                    {scanning && !result && (
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-[#38BDF8] animate-scanline pointer-events-none z-10" />
                    )}
                    <div id={containerId} className="min-h-12" />
                </div>

                {!scanning && !result && (
                    <button
                        onClick={startScanning}
                        className="w-full py-3 rounded-lg font-semibold text-sm bg-[#2563EB] hover:bg-[#3B82F6] text-[#F4F7FF] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <Camera className="w-4 h-4" />
                        <span>Start Scanning</span>
                    </button>
                )}

                {scanning && !result && !processing && (
                    <div className="flex items-center justify-center gap-2 text-xs text-[#38BDF8] py-2 font-mono">
                        <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                        <ScanLine className="w-4 h-4" />
                        <span>SCANNER ACTIVE — POINT AT PASS QR</span>
                    </div>
                )}

                {processing && (
                    <p className="text-center font-mono text-xs text-[#94A3B8] py-2">Verifying pass…</p>
                )}

                {result && (
                    <div className={`p-5 rounded-xl text-center space-y-3 border ${
                        result.success
                            ? "bg-[#38BDF8]/10 border-[#38BDF8]/40"
                            : "bg-rose-950/40 border-rose-500/40"
                    }`}>
                        {result.success ? (
                            <CheckCircle2 className="w-9 h-9 text-[#38BDF8] mx-auto" />
                        ) : (
                            <XCircle className="w-9 h-9 text-rose-400 mx-auto" />
                        )}
                        <p className={`text-sm font-medium ${result.success ? "text-[#38BDF8]" : "text-rose-200"}`}>
                            {result.message}
                        </p>
                        <button
                            onClick={scanNext}
                            className="mt-2 px-5 py-2 rounded-lg text-xs font-semibold bg-[#0E1424] text-[#F4F7FF] border border-slate-400/16 hover:border-[#3B82F6] transition-colors cursor-pointer"
                        >
                            Scan Next Attendee
                        </button>
                    </div>
                )}

                {scanning && (
                    <button
                        onClick={stopScanning}
                        className="w-full py-2.5 rounded-lg text-xs font-medium text-[#94A3B8] hover:text-[#F4F7FF] border border-slate-400/16 transition-colors cursor-pointer"
                    >
                        Stop Scanning
                    </button>
                )}
            </div>
        </div>
    )
}
