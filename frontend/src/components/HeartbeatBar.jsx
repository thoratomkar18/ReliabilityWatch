import { cn } from "../lib/utils";

export default function HeartbeatBar({ history = [], limit = 60, slaThreshold = 300 }) {
    // Take last 'limit' items. History is usually Oldest -> Newest for Charts.
    // For Heartbeat, visual order matches: Left (Old) -> Right (New)
    const data = history.slice(-limit);

    // Fill with empty slots if not enough data
    const paddedData = [...Array(Math.max(0, limit - data.length)).fill(null), ...data];

    const formatTime = (timestamp) => {
        if (!timestamp) return "Unknown";
        const date = new Date(timestamp);
        return isNaN(date.getTime()) ? "Unknown" : date.toLocaleTimeString();
    };

    return (
        <div className="flex items-end gap-1 h-8 w-full">
            {paddedData.map((item, i) => {
                if (!item) {
                    return (
                        <div
                            key={`empty-${i}`}
                            className="flex-1 h-full bg-white/5 rounded-sm"
                            title="No Data"
                        />
                    );
                }

                const isUp = item.status === "up" || item.statusCode === 200;
                const latency = item.latency || 0;
                const isSlaBreached = latency > slaThreshold;

                let colorClass = "bg-emerald-500";
                let statusText = "Up";

                if (!isUp) {
                    colorClass = "bg-red-500";
                    statusText = "Down";
                } else if (isSlaBreached) {
                    colorClass = "bg-yellow-500";
                    statusText = "Degraded";
                }

                // Enhanced tooltip with SLA info
                const tooltipText = isUp
                    ? isSlaBreached
                        ? `${formatTime(item.timestamp)} — ${statusText} (${latency}ms > ${slaThreshold}ms threshold)`
                        : `${formatTime(item.timestamp)} — ${statusText} (${latency}ms)`
                    : `${formatTime(item.timestamp)} — ${statusText}`;

                return (
                    <div
                        key={item._id || `check-${i}`}
                        className={cn(
                            "flex-1 rounded-sm transition-all hover:opacity-80 hover:scale-110 cursor-pointer",
                            colorClass,
                            "h-[60%] hover:h-full"
                        )}
                        title={tooltipText}
                    />
                );
            })}
        </div>
    );
}

