import { useState } from "react";
import { LogOut, Activity, ChevronDown, Plus, Trash2, Check, Monitor } from "lucide-react";
import { cn } from "../lib/utils";

export default function Navbar({ userName, services, selectedServiceId, onServiceChange, onAddService, onDeleteService, onLogout }) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const selectedService = services?.find(s => s._id === selectedServiceId);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

                {/* Left Side: Brand + Welcome */}
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-blue-500/10 p-2">
                            <Activity className="h-5 w-5 text-blue-500" />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-white">WatchTower</span>
                    </div>
                    {userName && (
                        <div className="hidden md:flex items-center gap-2 text-sm text-gray-400 border-l border-white/10 pl-6 h-8">
                            <span>Welcome,</span>
                            <span className="font-medium text-white">{userName}</span>
                        </div>
                    )}
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-2 md:gap-3">

                    {/* Custom Service Selector */}
                    {services && services.length > 0 && (
                        <div className="relative group">
                            {/* Backdrop for click-outside */}
                            {isDropdownOpen && (
                                <div
                                    className="fixed inset-0 z-40 cursor-default"
                                    onClick={() => setIsDropdownOpen(false)}
                                />
                            )}

                            {/* Trigger Button */}
                            <button
                                id="service-selector"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className={cn(
                                    "flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-all hover:bg-white/10 hover:border-white/20 active:scale-95",
                                    isDropdownOpen && "border-blue-500/50 bg-blue-500/10 ring-2 ring-blue-500/20"
                                )}
                                style={{ minWidth: "140px" }}
                            >
                                <div className="flex items-center gap-2 flex-1 overflow-hidden">
                                    <Monitor className="h-4 w-4 text-blue-400 flex-shrink-0" />
                                    <span className="text-sm font-medium text-white truncate max-w-[100px] md:max-w-full">
                                        {selectedService?.name || "Select"}
                                    </span>
                                </div>
                                <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform duration-200 flex-shrink-0", isDropdownOpen && "rotate-180")} />
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div className="absolute top-full right-0 mt-2 w-64 origin-top-right rounded-xl border border-white/10 bg-[#0A0A0A]/95 p-1.5 shadow-2xl backdrop-blur-xl ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-100">
                                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Your Services
                                    </div>
                                    <div className="space-y-0.5">
                                        {services.map(service => (
                                            <button
                                                key={service._id}
                                                onClick={() => {
                                                    onServiceChange(service._id);
                                                    setIsDropdownOpen(false);
                                                }}
                                                className={cn(
                                                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-all text-left",
                                                    selectedServiceId === service._id
                                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                                                )}
                                            >
                                                <span className="truncate flex-1">{service.name}</span>
                                                {selectedServiceId === service._id && (
                                                    <Check className="h-4 w-4 text-white ml-2 flex-shrink-0" />
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Footer Action */}
                                    <div className="mt-2 pt-2 border-t border-white/10">
                                        <button
                                            onClick={() => {
                                                setIsDropdownOpen(false);
                                                onAddService();
                                            }}
                                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-gray-400 hover:bg-white/5 hover:text-blue-400 transition-colors"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Add Another Service
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Delete Service Button (Only if service selected) */}
                    {selectedServiceId && (
                        <button
                            onClick={onDeleteService}
                            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-all hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30"
                            title="Delete Current Service"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    )}

                    <div className="h-6 w-px bg-white/10 mx-1"></div>

                    {/* Logout Button */}
                    <button
                        onClick={onLogout}
                        className="group flex items-center gap-2 rounded-lg px-2 md:px-3 py-1.5 text-sm font-medium text-gray-400 transition-all hover:bg-red-500/10 hover:text-red-400"
                        title="Logout"
                    >
                        <LogOut className="h-4 w-4" />
                        <span className="hidden md:inline">Logout</span>
                    </button>
                </div>

            </div>
        </nav>
    );
}
