import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json'
    }
});

// For JWT auth in the future:
// api.interceptors.request.use((config) => {
//     const token = localStorage.getItem('token');
//     if (token) config.headers.Authorization = `Bearer ${token}`;
//     return config;
// });

export const logAPI = {
    ingestMockAttack: (payload) => api.post('/logs/', payload),
};

export const threatsAPI = {
    getThreats: () => api.get('/threats/'),
};

export default api;
