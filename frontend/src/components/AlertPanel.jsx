import { useState } from "react";
import { AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRelativeTime } from "../lib/utils";
import { cn } from "../lib/utils";

export default function AlertPanel({ alerts, lastUpdated }) {
    const [expandedAlerts, setExpandedAlerts] = useState({});

    const toggleExpand = (alertId) => {
        setExpandedAlerts(prev => ({
            ...prev,
            [alertId]: !prev[alertId]
        }));
    };

    if (!alerts || !alerts.length) {
        return (
            <div className="w-full rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3 text-green-400">
                    <div className="p-2 rounded-full bg-green-500/10 ring-1 ring-green-500/20">
                        <CheckCircle size={18} />
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold">All systems healthy</h4>
                        <p className="text-xs text-green-500/60">
                            No active alerts detected
                            {lastUpdated && ` • Last checked: ${formatRelativeTime(lastUpdated)}`}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white">Active Alerts</h3>
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/20">
                    {alerts.length} Critical
                </span>
            </div>

            <div className="space-y-3">
                {alerts.map(alert => {
                    const isExpanded = expandedAlerts[alert._id];
                    const hasExplanation = alert.explanation?.title || alert.explanation?.description;

                    return (
                        <motion.div
                            key={alert._id}
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 hover:border-red-500/40 transition-colors"
                        >
                            <div className="flex items-start gap-3">
                                <div className="mt-0.5 p-1.5 rounded-lg bg-red-500/10 text-red-500">
                                    <AlertTriangle size={16} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-red-400 text-sm capitalize">
                                            {alert.type?.replace(/_/g, ' ').toLowerCase()} Alert
                                        </span>
                                        <span className="text-xs text-red-500/60 font-mono">
                                            {formatRelativeTime(alert.createdAt)}
                                        </span>
                                    </div>

                                    <p className="text-sm text-gray-300 mt-1">
                                        {alert.message}
                                    </p>

                                    {/* Status & Confidence Row */}
                                    <div className="mt-3 pt-3 border-t border-red-500/10 flex items-center justify-between">
                                        <div className="flex gap-4 text-xs">
                                            <div>
                                                <span className="text-gray-500 block">Status</span>
                                                <span className="text-gray-300 font-medium">
                                                    {alert.resolved ? "Resolved" : "Active"}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 block">Severity</span>
                                                <span className={cn(
                                                    "font-medium capitalize",
                                                    alert.severity === "critical" ? "text-red-400" : "text-yellow-400"
                                                )}>
                                                    {alert.severity || "warning"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Explanation Toggle */}
                                        {hasExplanation && (
                                            <button
                                                onClick={() => toggleExpand(alert._id)}
                                                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                                            >
                                                <Info size={12} />
                                                Why did this happen?
                                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                            </button>
                                        )}
                                    </div>

                                    {/* Expandable Explanation */}
                                    <AnimatePresence>
                                        {isExpanded && hasExplanation && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mt-3 pt-3 border-t border-red-500/10"
                                            >
                                                <div className="bg-white/5 rounded-lg p-3 text-xs">
                                                    <h5 className="font-semibold text-gray-300 mb-1">
                                                        {alert.explanation.title}
                                                    </h5>
                                                    <p className="text-gray-400 leading-relaxed">
                                                        {alert.explanation.description}
                                                    </p>
                                                    {alert.explanation.confidence && (
                                                        <div className="mt-2 flex items-center gap-2">
                                                            <span className="text-gray-500">Confidence:</span>
                                                            <span className="text-gray-300">{alert.explanation.confidence}%</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

