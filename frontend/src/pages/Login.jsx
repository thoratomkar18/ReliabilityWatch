import { useState } from "react";

// Wait, the project setup didn't specify a router. 
// Standard React usually needs `react-router-dom` or similar. 
// The user prompt in "Phase 6" Step 1 said "frontend/src/pages/Login.jsx".
// Step 6 "App.jsx" simply renders `<Dashboard />` or `<Login />`. 
// So I don't strictly need a router if I'm just doing conditional rendering in App.jsx.

export default function Login({ onLogin, onSwitchToRegister }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // Need to use full path if proxy isn't covering /auth (vite config covered /metrics)
            // Vite proxy config in Step 259 covers: '/metrics'. 
            // I need to update Vite config to proxy everything or specifically /auth too.
            // For now, I'll assume I update Vite config or use direct URL if needed.
            // Let's use relative path /auth/login and ensure I update Vite config.
            const res = await fetch("/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const contentType = res.headers.get("content-type");
            let data;

            if (contentType && contentType.includes("application/json")) {
                data = await res.json();
            } else {
                // Handle non-JSON responses (like plain text rate limit errors)
                const text = await res.text();
                if (!res.ok) {
                    throw new Error(text || "Login failed");
                }
                // If OK but text? Should be JSON.
                console.warn("Received non-JSON success response:", text);
                data = {}; // Fallback
            }

            if (!res.ok) {
                throw new Error(data.error || "Login failed");
            }

            if (data.token) {
                localStorage.setItem("token", data.token);
                if (data.user && data.user.name) {
                    localStorage.setItem("userName", data.user.name);
                }
                onLogin(data.user);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = async () => {
        try {
            setLoading(true);
            const res = await fetch("/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: "demo@watchtower.dev", password: "demo" })
            });
            const data = await res.json();
            if (data.token) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("userName", "Demo Recruiter");
                localStorage.setItem("isDemo", "true"); // Flag for Tour
                onLogin(data.user);
            }
        } catch (err) {
            setError("Demo login failed. Please ensure seed script ran.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-black text-white">
            <div className="w-full max-w-md space-y-8 rounded-xl border border-white/10 bg-white/5 p-10 backdrop-blur-md">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight">WatchTower</h2>
                    <p className="mt-2 text-sm text-gray-400">Sign in to your dashboard</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        <div>
                            <input
                                type="email"
                                required
                                className="relative block w-full rounded-md border border-white/10 bg-black/50 px-3 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <input
                                type="password"
                                required
                                className="relative block w-full rounded-md border border-white/10 bg-black/50 px-3 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-red-500 text-center">
                            {error}
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-all active:scale-95"
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-white/10"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="bg-[#0a0a0a] px-2 text-gray-500">Recruiters & Visitors</span>
                        </div>
                    </div>

                    <div>
                        <button
                            type="button"
                            onClick={() => {
                                setEmail("demo@watchtower.dev");
                                setPassword("demo");
                                // Small timeout to allow state update before auto-submit logic if we wanted, 
                                // but simpler to just call a separate demo handler or auto-submit.
                                // Let's just create a specific handler for clarity.
                                handleDemoLogin();
                            }}
                            className="group relative flex w-full justify-center rounded-md border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 hover:border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all active:scale-95"
                        >
                            ✨ Try Live Demo
                        </button>
                    </div>
                </form>
                <div className="mt-4 text-center text-sm">
                    <button onClick={onSwitchToRegister} className="text-blue-400 hover:text-blue-300">
                        Don't have an account? Sign up
                    </button>
                </div>
            </div>
        </div>
    );
}
