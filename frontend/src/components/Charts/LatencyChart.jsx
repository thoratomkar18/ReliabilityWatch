
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="rounded-lg border border-white/10 bg-black/80 p-3 backdrop-blur-md">
                <p className="mb-1 text-xs text-gray-400">
                    {new Date(label).toLocaleTimeString()}
                </p>
                <p className="font-mono text-sm font-bold text-blue-400">
                    {payload[0].value} ms
                </p>
            </div>
        );
    }
    return null;
};

const LatencyChart = ({ data }) => {
    if (!data || data.length === 0) return null;

    return (
        <div className="h-[300px] w-full rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <h3 className="mb-6 text-lg font-medium text-white">Latency Trend</h3>
            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="rgba(255,255,255,0.05)"
                        />
                        <XAxis
                            dataKey="timestamp"
                            tickFormatter={(time) =>
                                new Date(time).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                            }
                            stroke="#525252"
                            tick={{ fill: "#525252", fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            minTickGap={30}
                        />
                        <YAxis
                            stroke="#525252"
                            tick={{ fill: "#525252", fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            unit=" ms"
                            width={40}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#3b82f6", strokeWidth: 1, strokeDasharray: "4 4" }} />
                        <Line
                            type="monotone"
                            dataKey="responseTime"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default LatencyChart;
