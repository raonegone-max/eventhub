import { useEffect, useLayoutEffect, useRef, useState } from "react"

export function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(() =>
        typeof window !== "undefined"
            ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
            : false
    )

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
        const onChange = (e) => setReduced(e.matches)
        mq.addEventListener("change", onChange)
        return () => mq.removeEventListener("change", onChange)
    }, [])

    return reduced
}

export function ScrollProgressBar() {
    const [progress, setProgress] = useState(0)
    const reduced = usePrefersReducedMotion()

    useEffect(() => {
        if (reduced) return

        function update() {
            const doc = document.documentElement
            const max = doc.scrollHeight - window.innerHeight
            const pct = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0
            setProgress(pct)
        }

        update()
        window.addEventListener("scroll", update, { passive: true })
        window.addEventListener("resize", update, { passive: true })
        return () => {
            window.removeEventListener("scroll", update)
            window.removeEventListener("resize", update)
        }
    }, [reduced])

    if (reduced) return null

    return (
        <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none bg-transparent"
        >
            <div
                className="h-full bg-[#2563EB] origin-left transition-transform duration-150 ease-out"
                style={{ transform: `scaleX(${progress})` }}
            />
        </div>
    )
}

export function RevealSection({ children, className = "" }) {
    const ref = useRef(null)
    const reduced = usePrefersReducedMotion()
    const [visible, setVisible] = useState(reduced)

    useEffect(() => {
        if (reduced) {
            setVisible(true)
            return
        }

        const el = ref.current
        if (!el) return

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setVisible(true)
                    observer.disconnect()
                }
            },
            { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
        )

        observer.observe(el)
        return () => observer.disconnect()
    }, [reduced])

    return (
        <div
            ref={ref}
            className={`reveal-section ${visible ? "is-visible" : ""} ${className}`}
        >
            {children}
        </div>
    )
}

export function usePointerTilt(maxDeg = 4) {
    const reduced = usePrefersReducedMotion()
    const [state, setState] = useState({ rx: 0, ry: 0, mx: 50, my: 50 })

    function onMouseMove(e) {
        if (reduced) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const px = (e.clientX - rect.left) / rect.width
        const py = (e.clientY - rect.top) / rect.height
        const clamped = Math.min(Math.max(maxDeg, 0), 5)
        setState({
            rx: Number((-(py - 0.5) * 2 * clamped).toFixed(2)),
            ry: Number(((px - 0.5) * 2 * clamped).toFixed(2)),
            mx: Math.round(px * 100),
            my: Math.round(py * 100)
        })
    }

    function onMouseLeave() {
        setState({ rx: 0, ry: 0, mx: 50, my: 50 })
    }

    const style = reduced
        ? undefined
        : {
              transform: `perspective(1100px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
              "--mx": `${state.mx}%`,
              "--my": `${state.my}%`
          }

    return { style, onMouseMove, onMouseLeave }
}

export function useSharedIndicator(activeKey, containerRef) {
    const [rect, setRect] = useState({ x: 0, y: 0, width: 0, height: 0, ready: false })
    const itemRefs = useRef({})

    const setItemRef = (key) => (el) => {
        if (el) {
            itemRefs.current[key] = el
        } else {
            delete itemRefs.current[key]
        }
    }

    useLayoutEffect(() => {
        function measure() {
            const container = containerRef?.current
            const activeEl = itemRefs.current[activeKey]
            if (!container || !activeEl) {
                setRect((prev) => (prev.ready ? { ...prev, ready: false } : prev))
                return
            }
            const nextX = activeEl.offsetLeft
            const nextY = activeEl.offsetTop
            const nextW = activeEl.offsetWidth
            const nextH = activeEl.offsetHeight
            setRect({ x: nextX, y: nextY, width: nextW, height: nextH, ready: true })
        }

        measure()
        window.addEventListener("resize", measure)
        return () => window.removeEventListener("resize", measure)
    }, [activeKey, containerRef])

    const style = {
        transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        opacity: rect.ready ? 1 : 0
    }

    return { setItemRef, style, rect, ready: rect.ready }
}

export function useDialogAccessibility(isOpen, onClose, dialogRef) {
    const previousFocusRef = useRef(null)

    useEffect(() => {
        if (!isOpen) return

        previousFocusRef.current = document.activeElement
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        const focusTimer = window.setTimeout(() => {
            dialogRef?.current?.focus()
        }, 10)

        function handleKeyDown(e) {
            if (e.key === "Escape") {
                e.preventDefault()
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => {
            window.clearTimeout(focusTimer)
            window.removeEventListener("keydown", handleKeyDown)
            document.body.style.overflow = prevOverflow
            if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
                previousFocusRef.current.focus()
            }
        }
    }, [isOpen, onClose, dialogRef])
}
