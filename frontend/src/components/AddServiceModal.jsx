import { useState, useEffect } from "react";
import { createService } from "../services/metricsApi";
import { Plus, Globe, Activity, X } from "lucide-react";

export default function AddServiceModal({ isOpen, onClose, onServiceAdded, isForceOpen = false }) {
    const [formData, setFormData] = useState({
        name: "",
        url: "",
        expectedSLA: 99.9
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Keyboard accessibility: Escape to close
    useEffect(() => {
        if (!isOpen || isForceOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isForceOpen, onClose]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await createService(formData);
            setFormData({ name: "", url: "", expectedSLA: 99.9 }); // Reset
            onServiceAdded(); // Refresh parent
            if (onClose) onClose();
        } catch (err) {
            setError("Failed to create service. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#0a0a0a] p-8 shadow-2xl ring-1 ring-white/10">

                {/* Close Button (Hidden if forced open) */}
                {!isForceOpen && (
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                )}

                <div className="mb-6 flex justify-center">
                    <div className="rounded-full bg-blue-500/10 p-4 ring-1 ring-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                        <Activity className="h-8 w-8 text-blue-400" />
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold tracking-tight text-white">
                        {isForceOpen ? "Welcome to WatchTower" : "Add New Service"}
                    </h2>
                    <p className="mt-2 text-sm text-gray-400">
                        {isForceOpen
                            ? "Let's set up your first monitor. Enter the details below."
                            : "Expand your monitoring coverage by adding another service."}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Service Name</label>
                        <div className="relative">
                            <input
                                type="text"
                                required
                                autoFocus
                                className="block w-full rounded-lg border border-white/10 bg-white/5 p-3 pl-10 text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                                placeholder="e.g. Authenticator API"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            <Activity className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Endpoint URL</label>
                        <div className="relative">
                            <input
                                type="url"
                                required
                                className="block w-full rounded-lg border border-white/10 bg-white/5 p-3 pl-10 text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                                placeholder="https://api.myapp.com"
                                value={formData.url}
                                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                            />
                            <Globe className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                        </div>
                    </div>

                    {error && <div className="text-sm text-red-400 text-center">{error}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="group mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600/90 py-3 font-semibold text-white transition-all hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] disabled:opacity-50"
                    >
                        {loading ? (
                            "Configuring..."
                        ) : (
                            <>
                                <Plus className="h-5 w-5" />
                                {isForceOpen ? "Start Monitoring" : "Add Service"}
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
