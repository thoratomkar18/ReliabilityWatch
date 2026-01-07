
import {
    AreaChart,
    Area,
    XAxis,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

const UptimeChart = ({ data }) => {
    if (!data || data.length === 0) return null;

    // Transform data: 1 for success, 0 for failure
    const chartData = data.map(item => ({
        ...item,
        value: item.status === 'success' ? 1 : 0
    }));

    return (
        <div className="h-[300px] w-full rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <h3 className="mb-6 text-lg font-medium text-white">Status History</h3>
            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorStatus" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="timestamp"
                            hide={true}
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const isUp = payload[0].value === 1;
                                    return (
                                        <div className="rounded-lg border border-white/10 bg-black/80 p-2 text-xs backdrop-blur-md">
                                            <span className={isUp ? "text-green-400" : "text-red-400"}>
                                                {isUp ? "Operational" : "Downtime"}
                                            </span>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Area
                            type="step"
                            dataKey="value"
                            stroke="#22c55e"
                            fillOpacity={1}
                            fill="url(#colorStatus)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default UptimeChart;
