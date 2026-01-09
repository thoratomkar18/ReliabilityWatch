import React, { useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft } from "lucide-react";

// The tour steps configuration
const tourSteps = [
    {
        target: null, // Center modal for intro
        title: "Welcome to WatchTower",
        content: "Experience the future of reliability monitoring. Let's take a quick tour.",
        position: "center"
    },
    {
        target: "service-selector",
        title: "Manage Services",
        content: "Switch between your microservices here, or add new ones to start monitoring.",
        position: "bottom-right" // Changed to bottom-right to keep it on screen
    },
    {
        target: "alerts-section",
        title: "Real-time Alerts",
        content: "Critical issues appear here instantly with AI-powered root cause analysis.",
        position: "bottom"
    },
    {
        target: "services-section",
        title: "Health Timeline",
        content: "Visual heartbeat of your system. Green blocks are healthy, red indicates failures.",
        position: "top"
    },
    {
        target: "metrics-section",
        title: "Key Metrics",
        content: "Track Uptime, Latency, and Error Rates with high-precision real-time data.",
        position: "top"
    }
];

export default function DemoGuide({ onComplete }) {
    const [step, setStep] = useState(0);
    const [rect, setRect] = useState(null);
    const [isStepTransition, setIsStepTransition] = useState(false);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

    // Track previous step to detect "Step Changes" vs "Scroll Updates"
    const prevStepRef = useRef(step);
    const TOOLTIP_WIDTH = 380;
    const TOOLTIP_HEIGHT = 200; // Approx
    const MARGIN = 20;

    const currentStepData = tourSteps[step];
    const isSpotlight = !!currentStepData.target;

    // Detect step changes to enable smooth transition
    useEffect(() => {
        if (prevStepRef.current !== step) {
            setIsStepTransition(true);
            const timer = setTimeout(() => setIsStepTransition(false), 500);
            prevStepRef.current = step;
            return () => clearTimeout(timer);
        }
    }, [step]);

    // Robust Rect Tracker & Tooltip Positioner
    const updateRect = useCallback(() => {
        if (currentStepData.target) {
            const el = document.getElementById(currentStepData.target);
            if (el) {
                const r = el.getBoundingClientRect();
                const padding = 6;

                // 1. Set the highlight rect
                const newRect = {
                    top: Math.round(r.top - padding),
                    left: Math.round(r.left - padding),
                    width: Math.round(r.width + (padding * 2)),
                    height: Math.round(r.height + (padding * 2)),
                    bottom: Math.round(r.bottom + padding),
                    right: Math.round(r.right + padding)
                };
                setRect(newRect);

                // 2. Calculate Tooltip Position with Clamping
                let x = 0;
                let y = 0;

                // Base calculation based on preference
                if (currentStepData.position === 'bottom-right') {
                    // Align right edge of tooltip with right edge of target
                    x = newRect.right - TOOLTIP_WIDTH;
                    y = newRect.bottom + MARGIN;
                } else if (currentStepData.position === 'bottom-left') {
                    x = newRect.left;
                    y = newRect.bottom + MARGIN;
                } else if (currentStepData.position === 'left') {
                    x = newRect.left - TOOLTIP_WIDTH - MARGIN;
                    y = newRect.top;
                } else if (currentStepData.position === 'top') {
                    x = newRect.left + (newRect.width / 2) - (TOOLTIP_WIDTH / 2);
                    y = newRect.top - TOOLTIP_HEIGHT - MARGIN;
                } else {
                    // Default Bottom Center
                    x = newRect.left + (newRect.width / 2) - (TOOLTIP_WIDTH / 2);
                    y = newRect.bottom + MARGIN;
                }

                // 3. Screen Clamping (Keep it inside the viewport)
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                // Horizontal Clamp
                if (x + TOOLTIP_WIDTH > viewportWidth - MARGIN) {
                    x = viewportWidth - TOOLTIP_WIDTH - MARGIN;
                }
                if (x < MARGIN) {
                    x = MARGIN;
                }

                // Vertical Clamp (Simple fallback if goes off top/bottom)
                // If it goes off bottom, flip to top? For now just clamp or let scroll handle it.
                // We'll trust the requested positions (top/bottom) mostly, but just ensure x is safe.

                setTooltipPos({ x, y });
            }
        } else {
            setRect(null);
            setTooltipPos({ x: 0, y: 0 }); // Center handled by CSS/Flex
        }
    }, [currentStepData]);

    // Scroll Into View & Resize Observer
    useLayoutEffect(() => {
        if (currentStepData.target) {
            const el = document.getElementById(currentStepData.target);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
                const resizeObserver = new ResizeObserver(() => updateRect());
                resizeObserver.observe(el);
                const interval = setInterval(updateRect, 100);
                return () => {
                    resizeObserver.disconnect();
                    clearInterval(interval);
                };
            }
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        updateRect();
    }, [step, currentStepData.target, updateRect]);

    // Global listeners
    useEffect(() => {
        window.addEventListener("scroll", updateRect, { passive: true });
        window.addEventListener("resize", updateRect, { passive: true });
        return () => {
            window.removeEventListener("scroll", updateRect);
            window.removeEventListener("resize", updateRect);
        };
    }, [updateRect]);

    const handleNext = () => {
        if (step < tourSteps.length - 1) setStep(step + 1);
        else onComplete();
    };

    const handlePrev = () => {
        if (step > 0) setStep(step - 1);
    };

    const transitionConfig = isStepTransition
        ? { type: "spring", stiffness: 300, damping: 30 }
        : { duration: 0 };

    return (
        <AnimatePresence mode="wait">
            <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">

                {/* 1. Blur Overlay */}
                {isSpotlight && rect ? (
                    <>
                        <motion.div
                            className="absolute bg-black/60 backdrop-blur-[4px] pointer-events-auto"
                            initial={false}
                            animate={{ height: rect.top + 1 }}
                            transition={transitionConfig}
                            style={{ top: 0, left: 0, right: 0 }}
                        />
                        <motion.div
                            className="absolute bg-black/60 backdrop-blur-[4px] pointer-events-auto"
                            initial={false}
                            animate={{ top: rect.top + rect.height - 1 }}
                            transition={transitionConfig}
                            style={{ bottom: 0, left: 0, right: 0 }}
                        />
                        <motion.div
                            className="absolute bg-black/60 backdrop-blur-[4px] pointer-events-auto"
                            initial={false}
                            animate={{
                                top: rect.top,
                                height: rect.height,
                                width: rect.left + 1
                            }}
                            transition={transitionConfig}
                            style={{ left: 0 }}
                        />
                        <motion.div
                            className="absolute bg-black/60 backdrop-blur-[4px] pointer-events-auto"
                            initial={false}
                            animate={{
                                top: rect.top,
                                height: rect.height,
                                left: rect.left + rect.width - 1
                            }}
                            transition={transitionConfig}
                            style={{ right: 0 }}
                        />
                        <motion.div
                            className="absolute border-2 border-blue-500/50 rounded-xl pointer-events-none shadow-[0_0_30px_rgba(59,130,246,0.3)]"
                            initial={false}
                            animate={{
                                top: rect.top,
                                left: rect.left,
                                width: rect.width,
                                height: rect.height
                            }}
                            transition={transitionConfig}
                        />
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-[8px] pointer-events-auto"
                    />
                )}

                {/* 2. Tooltip */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            x: rect ? tooltipPos.x : 0,
                            y: rect ? tooltipPos.y : 0,
                            position: rect ? "absolute" : "relative",
                            // Important: Reset top/left to 0 when using current absolute transform mapping
                            top: 0,
                            left: 0
                        }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="pointer-events-auto overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] p-6 shadow-2xl shadow-blue-500/10 z-[101]"
                        style={{
                            width: TOOLTIP_WIDTH,
                            transformOrigin: "center center"
                        }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold tracking-widest text-blue-400 uppercase">
                                Tour {step + 1}/{tourSteps.length}
                            </span>
                            <button onClick={onComplete} className="text-gray-500 hover:text-white">
                                <X size={16} />
                            </button>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">{currentStepData.title}</h3>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                            {currentStepData.content}
                        </p>

                        <div className="flex items-center justify-between">
                            <button
                                onClick={handlePrev}
                                disabled={step === 0}
                                className={`text-sm font-medium ${step === 0 ? "text-gray-700" : "text-gray-400 hover:text-white"}`}
                            >
                                Back
                            </button>
                            <button
                                onClick={handleNext}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-all"
                            >
                                {step === tourSteps.length - 1 ? "Finish" : "Next"}
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </AnimatePresence>
    );
}
