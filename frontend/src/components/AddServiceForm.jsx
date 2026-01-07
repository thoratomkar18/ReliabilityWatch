import { useState } from "react";
import { createService } from "../services/metricsApi";
import { Plus, Globe, Activity } from "lucide-react";

export default function AddServiceForm({ onServiceAdded }) {
    const [formData, setFormData] = useState({
        name: "",
        url: "",
        expectedSLA: 99.9
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await createService(formData);
            onServiceAdded();
        } catch (err) {
            setError("Failed to create service. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl">
                <div className="mb-6 flex justify-center">
                    <div className="rounded-full bg-blue-500/20 p-4 ring-1 ring-blue-500/50">
                        <Activity className="h-8 w-8 text-blue-400" />
                    </div>
                </div>

                <h2 className="text-3xl font-bold tracking-tight text-white">Welcome to WatchTower</h2>
                <p className="mt-2 text-gray-400">
                    You don't have any services yet. Add your first service to start monitoring uptime and latency in real-time.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5 text-left">

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Service Name</label>
                        <div className="relative">
                            <input
                                type="text"
                                required
                                className="block w-full rounded-lg border border-white/10 bg-black/50 p-3 pl-10 text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="e.g. Primary API Server"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            <Activity className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Service URL</label>
                        <div className="relative">
                            <input
                                type="url"
                                required
                                className="block w-full rounded-lg border border-white/10 bg-black/50 p-3 pl-10 text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="https://api.example.com"
                                value={formData.url}
                                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                            />
                            <Globe className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                        </div>
                    </div>

                    {error && <div className="text-sm text-red-400">{error}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="group flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition-all hover:bg-blue-500 disabled:opacity-50"
                    >
                        {loading ? (
                            "Creating..."
                        ) : (
                            <>
                                <Plus className="h-5 w-5" />
                                Start Monitoring
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
