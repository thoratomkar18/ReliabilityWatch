import { useState, useEffect, useCallback } from "react";
import MetricCard from "../components/MetricCard";
import LatencyChart from "../components/Charts/LatencyChart";
import UptimeChart from "../components/Charts/UptimeChart";
import RecentChecksTable from "../components/RecentChecksTable";
import AlertPanel from "../components/AlertPanel";
import AddServiceModal from "../components/AddServiceModal";
import Navbar from "../components/Navbar";
import Skeleton from "../components/Skeleton";
import HeartbeatBar from "../components/HeartbeatBar";
import DemoGuide from "../components/DemoGuide";
import { metricsApi, fetchAlerts, fetchServices, deleteService } from "../services/metricsApi";
import { Activity, Clock, AlertTriangle, ShieldAlert, RefreshCw, Calendar } from "lucide-react";
import { cn } from "../lib/utils";

const Dashboard = ({ onLogout }) => {
    const [services, setServices] = useState([]);
    const [selectedServiceId, setSelectedServiceId] = useState(null);
    const [loadingServices, setLoadingServices] = useState(true);
    const [loadingMetrics, setLoadingMetrics] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // User Preferences
    const userName = localStorage.getItem("userName") || "User";
    const savedTimeRange = parseInt(localStorage.getItem("timeRange")) || 1;
    const [timeRange, setTimeRange] = useState(savedTimeRange); // Hours: 1, 24, 168 (7d), 720 (30d)
    const [lastUpdated, setLastUpdated] = useState(new Date());

    // Get selected service SLA threshold for HeartbeatBar
    const selectedService = services?.find(s => s._id === selectedServiceId);
    const slaThreshold = selectedService?.expectedSLA || 300;

    // Handle time range change with persistence
    const handleTimeRangeChange = (value) => {
        setTimeRange(value);
        localStorage.setItem("timeRange", value.toString());
    };

    const [metrics, setMetrics] = useState({
        uptime: { value: "...", subtext: "Loading..." },
        latency: { value: "...", subtext: "Loading..." },
        failureRate: { value: "...", subtext: "Loading..." },
        slaBreaches: { value: "...", subtext: "Loading..." },
    });
    const [history, setHistory] = useState([]);
    const [alerts, setAlerts] = useState([]);

    const loadServices = () => {
        setLoadingServices(true);
        fetchServices().then(data => {
            setServices(data || []);

            if (!data || data.length === 0) {
                setIsModalOpen(true);
                setSelectedServiceId(null);
            }
            else if (data.length > 0) {
                const savedId = localStorage.getItem("lastServiceId");
                const isValidSaved = savedId && data.find(s => s._id === savedId);

                if (isValidSaved) {
                    setSelectedServiceId(savedId);
                } else {
                    setSelectedServiceId(data[0]._id);
                }
            }
            setLoadingServices(false);
        });
    };

    const handleDeleteService = async () => {
        if (!selectedServiceId) return;

        if (window.confirm("Are you sure you want to delete this service? This action cannot be undone.")) {
            try {
                await deleteService(selectedServiceId);
                localStorage.removeItem("lastServiceId");
                loadServices();
            } catch (error) {
                alert("Failed to delete service");
            }
        }
    };

    // Core Metrics Loader
    const loadMetrics = useCallback(async () => {
        if (!selectedServiceId) return;
        setLoadingMetrics(true);

        try {
            const [uptime, latency, failure, sla, historyData, alertsData] = await Promise.all([
                metricsApi.getUptime(selectedServiceId, timeRange),
                metricsApi.getLatency(selectedServiceId, timeRange),
                metricsApi.getFailureRate(selectedServiceId, timeRange),
                metricsApi.getSlaBreaches(selectedServiceId, timeRange),
                metricsApi.getHistory(selectedServiceId, timeRange),
                fetchAlerts(selectedServiceId)
            ]);

            setMetrics({
                uptime: {
                    value: uptime ? `${uptime.uptimePercentage}%` : "N/A",
                    subtext: `Last ${timeRange} ${timeRange === 1 ? 'hour' : 'hours'}`,
                },
                latency: {
                    value: latency ? `${latency.averageLatency}ms` : "N/A",
                    subtext: `Avg of ${latency?.sampleSize || 0} requests`,
                },
                failureRate: {
                    value: failure ? `${failure.failureRatePercentage}%` : "N/A",
                    subtext: `${failure?.failedChecks || 0} failed checks`,
                },
                slaBreaches: {
                    value: sla ? `${sla.slaBreaches}` : "N/A",
                    subtext: `${sla?.slaBreachPercentage}% breach rate`,
                },
            });

            if (historyData) setHistory(historyData);
            if (alertsData) setAlerts(alertsData);
            setLastUpdated(new Date());

        } catch (error) {
            console.error("Failed to load metrics", error);
        } finally {
            setLoadingMetrics(false);
        }
    }, [selectedServiceId, timeRange]);

    // 1. Fetch Services on Mount
    useEffect(() => {
        loadServices();
    }, []);

    // 2. Fetch Metrics when Service or TimeRange changes
    useEffect(() => {
        if (selectedServiceId) {
            localStorage.setItem("lastServiceId", selectedServiceId);
            loadMetrics();
        }
    }, [loadMetrics]);

    // Demo Tour Logic
    const [showDemoTour, setShowDemoTour] = useState(false);

    useEffect(() => {
        const isDemo = localStorage.getItem("isDemo") === "true";
        const tourCompleted = localStorage.getItem("demoTourCompleted") === "true";
        if (isDemo && !tourCompleted) {
            setShowDemoTour(true);
        }
    }, []);

    const handleTourComplete = () => {
        setShowDemoTour(false);
        localStorage.setItem("demoTourCompleted", "true");
    };

    // 3. Auto-Refresh every 30s
    useEffect(() => {
        if (!selectedServiceId) return;
        const interval = setInterval(loadMetrics, 30000);
        return () => clearInterval(interval);
    }, [loadMetrics, selectedServiceId]);

    const tableData = [...history].reverse();

    // Time Selection Options
    const timeOptions = [
        { label: "1H", value: 1 },
        { label: "24H", value: 24 },
        { label: "7D", value: 168 },
        { label: "30D", value: 720 },
    ];

    return (
        <div className="min-h-screen bg-background relative">
            {showDemoTour && <DemoGuide onComplete={handleTourComplete} />}

            <Navbar
                userName={userName}
                services={services}
                selectedServiceId={selectedServiceId}
                onServiceChange={setSelectedServiceId}
                onAddService={() => setIsModalOpen(true)}
                onDeleteService={handleDeleteService}
                onLogout={onLogout}
            />

            <AddServiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onServiceAdded={() => {
                    loadServices();
                    setIsModalOpen(false);
                }}
                isForceOpen={services.length === 0}
            />

            <div className="mx-auto max-w-7xl px-8 pt-24 pb-10">

                {/* Control Toolbar */}
                <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Status/Heartbeat Header - Left Empty or Title? Let's put Alerts/Heartbeat Section Title */}
                    <div className="flex items-center gap-2 text-gray-400">
                        {/* Optional: Add "System Status" text or leave handled by AlertPanel */}
                    </div>

                    {/* Controls */}
                    <div className={cn(
                        "flex items-center gap-3 bg-white/5 p-1 rounded-lg border border-white/10 w-fit self-end",
                        loadingMetrics && "opacity-50 pointer-events-none"
                    )}>
                        {timeOptions.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => handleTimeRangeChange(opt.value)}
                                disabled={loadingMetrics}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                                    timeRange === opt.value
                                        ? "bg-blue-600 text-white shadow-lg"
                                        : "text-gray-400 hover:text-white hover:bg-white/5",
                                    loadingMetrics && "cursor-not-allowed"
                                )}
                            >
                                {opt.label}
                            </button>
                        ))}
                        <div className="w-px h-4 bg-white/10 mx-1"></div>
                        <button
                            onClick={loadMetrics}
                            disabled={loadingMetrics}
                            className={cn(
                                "p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition-colors",
                                "active:scale-95 transition-transform", // Micro interaction
                                loadingMetrics && "cursor-not-allowed"
                            )}
                            title="Refresh Now"
                        >
                            <RefreshCw className={cn("h-4 w-4", loadingMetrics && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Alerts Section (Keep at top) */}
                <div id="alerts-section" className="mb-8">
                    {loadingMetrics || loadingServices ? (
                        <Skeleton className="h-32 w-full rounded-xl" />
                    ) : (
                        <AlertPanel alerts={alerts} lastUpdated={lastUpdated} />
                    )}
                </div>

                {/* Heartbeat Section (New) */}
                <div id="services-section" className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-400">System Health Timeline ({timeRange === 1 ? 'Last 60 Minutes' : 'Recent History'})</h3>
                        <span className="text-xs text-gray-500">Updated: {lastUpdated.toLocaleTimeString()}</span>
                    </div>
                    {loadingMetrics || loadingServices ? (
                        <Skeleton className="h-8 w-full rounded-sm" />
                    ) : (
                        <HeartbeatBar history={history} limit={60} slaThreshold={slaThreshold} />
                    )}
                </div>

                {/* Metric Cards */}
                <div id="metrics-section" className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
                    <MetricCard
                        title="Uptime"
                        value={metrics.uptime.value}
                        subtext={metrics.uptime.subtext}
                        context="Target: 99.9%"
                        icon={Activity}
                        isLoading={loadingMetrics || loadingServices}
                    />
                    <MetricCard
                        title="Avg Response Time"
                        value={metrics.latency.value}
                        subtext={metrics.latency.subtext}
                        context={`Threshold: ${slaThreshold}ms`}
                        icon={Clock}
                        isLoading={loadingMetrics || loadingServices}
                    />
                    <MetricCard
                        title="Request Failure Rate"
                        value={metrics.failureRate.value}
                        subtext={metrics.failureRate.subtext}
                        context="Acceptable: < 1%"
                        icon={AlertTriangle}
                        isLoading={loadingMetrics || loadingServices}
                    />
                    <MetricCard
                        title="SLA Breaches"
                        value={metrics.slaBreaches.value}
                        subtext={metrics.slaBreaches.subtext}
                        context="Alert after 3 violations"
                        icon={ShieldAlert}
                        isLoading={loadingMetrics || loadingServices}
                    />
                </div>

                {/* Charts Section */}
                <div className="grid gap-6 md:grid-cols-2 mb-8">
                    {loadingMetrics || loadingServices ? (
                        <>
                            <Skeleton className="h-[350px] w-full rounded-xl" />
                            <Skeleton className="h-[350px] w-full rounded-xl" />
                        </>
                    ) : (
                        <>
                            <LatencyChart data={history} />
                            <UptimeChart data={history} />
                        </>
                    )}
                </div>

                {/* Recent Checks Table */}
                <div className="grid gap-6">
                    {loadingMetrics || loadingServices ? (
                        <Skeleton className="h-[400px] w-full rounded-xl" />
                    ) : (
                        <RecentChecksTable data={tableData} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
