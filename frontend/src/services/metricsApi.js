// Helper to fetch data with Auth
const authFetch = async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");
    const headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };

    // Determine URL: Allow absolute, or specific prefixes like /auth, /services, /alerts to go to root
    let url = endpoint;
    if (!endpoint.startsWith('http') && !endpoint.startsWith('/auth') && !endpoint.startsWith('/services') && !endpoint.startsWith('/alerts')) {
        url = `/metrics/${endpoint.replace(/^\//, '')}`;
    } else if (endpoint.startsWith('/')) {
        // Keep relative paths starting with /services, /alerts as is (proxy handles them)
        url = endpoint;
    }

    const res = await fetch(url, {
        ...options,
        headers
    });

    // Handle 401 Unauthorized by clearing token (optional but good practice)
    if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return null;
    }

    return res.json();
};

const fetchMetric = async (endpoint, serviceId, hours = 1) => {
    try {
        // Construct query params
        const query = `?serviceId=${serviceId}&hours=${hours}`;
        return await authFetch(`${endpoint}${query}`);
    } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        return null;
    }
};

export const fetchAlerts = async (serviceId) => {
    try {
        return await authFetch(`/alerts?serviceId=${serviceId}`);
    } catch (error) {
        console.error("Error fetching alerts:", error);
        return [];
    }
};

// New: Fetch User's Services
export const createService = async (serviceData) => {
    try {
        const res = await authFetch("/services", {
            method: "POST",
            body: JSON.stringify(serviceData)
        });
        return res;
    } catch (error) {
        console.error("Error creating service:", error);
        throw error;
    }
};

export const deleteService = async (serviceId) => {
    try {
        return await authFetch(`/services/${serviceId}`, {
            method: "DELETE"
        });
    } catch (error) {
        console.error("Error deleting service:", error);
        throw error;
    }
};

export const fetchServices = async () => {
    try {
        return await authFetch("/services");
    } catch (error) {
        console.error("Error fetching services:", error);
        return [];
    }
};

export const metricsApi = {
    getUptime: (serviceId, hours) => fetchMetric('uptime', serviceId, hours),
    getLatency: (serviceId, hours) => fetchMetric('latency', serviceId, hours),
    getFailureRate: (serviceId, hours) => fetchMetric('failure-rate', serviceId, hours),
    getSlaBreaches: (serviceId, hours) => fetchMetric('sla-breaches', serviceId, hours),
    getHistory: (serviceId, hours) => fetchMetric('history', serviceId, hours),
};
