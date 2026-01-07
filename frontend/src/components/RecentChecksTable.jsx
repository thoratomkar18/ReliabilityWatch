import { CheckCircle2, XCircle, Clock, Activity } from "lucide-react";
import { cn, formatRelativeTime } from "../lib/utils";

const RecentChecksTable = ({ data }) => {
    // Empty State
    if (!data || data.length === 0) {
        return (
            <div className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-8 text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Activity className="h-6 w-6 text-blue-400 animate-pulse" />
                </div>
                <h3 className="text-lg font-medium text-white">No checks yet</h3>
                <p className="text-gray-400 mt-1">Monitoring will start shortly...</p>
            </div>
        );
    }

    // Take last 10 checks
    const recentChecks = data.slice(0, 10);

    return (
        <div className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-lg font-medium text-white">Recent Checks</h3>
                <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Live Feed</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-white/5 text-gray-400">
                            <th className="px-6 py-3 font-medium">Status</th>
                            <th className="px-6 py-3 font-medium">Response Time</th>
                            <th className="px-6 py-3 font-medium text-right">Time</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {recentChecks.map((check, i) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        {check.status === "success" ? (
                                            <>
                                                <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                                                <span className="text-gray-200 font-medium">Up</span>
                                            </>
                                        ) : (
                                            <>
                                                <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
                                                <span className="text-gray-200 font-medium">Down</span>
                                            </>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 font-mono text-gray-400 group-hover:text-white transition-colors">
                                        <Clock className="h-3 w-3" />
                                        {check.responseTime}ms
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-500 text-right font-mono text-xs">
                                    {formatRelativeTime(check.timestamp)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentChecksTable;
