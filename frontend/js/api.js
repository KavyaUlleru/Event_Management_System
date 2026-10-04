const API_URL = 'http://localhost:5000/api';

async function fetchAPI(endpoint, method = 'GET', body = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    } else {
        // Fallback to getToken if not explicitly provided
        const storedToken = getToken();
        if (storedToken) {
            headers['Authorization'] = `Bearer ${storedToken}`;
        }
    }

    const config = {
        method,
        headers,
    };

    if (body) {
        config.body = JSON.stringify(body);
    }

    try {
        const res = await fetch(`${API_URL}${endpoint}`, config);
        const data = await res.json();

        if (!res.ok) {
            // Token verification enforcement
            if (res.status === 401) {
                localStorage.clear();
                if (!window.location.pathname.endsWith('login.html') && 
                    !window.location.pathname.endsWith('login-admin.html') && 
                    !window.location.pathname.endsWith('index.html') &&
                    window.location.pathname !== '/' && window.location.pathname !== '') {
                    window.location.href = 'login.html';
                }
            }
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Helper to get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Helper to format 24h time to 12h with AM/PM
function formatTime(time24) {
    if (!time24 || time24 === 'N/A') return 'N/A';
    try {
        const [hours, minutes] = time24.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    } catch (e) {
        return time24;
    }
}

// Token Verification on Page Load
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;
    const isPublicPage = path.endsWith('login.html') || 
                         path.endsWith('signup.html') || 
                         path.endsWith('login-admin.html') || 
                         path.endsWith('index.html') || 
                         path === '/' || path === '';

    const token = getToken();

    // If on a protected page, verify token right away
    if (!isPublicPage) {
        if (!token) {
            window.location.href = 'login.html';
            return;
        }
        try {
            await fetchAPI('/auth/me'); // uses fetchAPI which auto-handles 401
        } catch (err) {
            console.error('Session invalid:', err);
            // fetchAPI will redirect on 401 anyway, but just in case:
            localStorage.clear();
            window.location.href = 'login.html';
        }
    }
});
