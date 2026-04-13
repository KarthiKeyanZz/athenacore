import { useStore } from '../state/store'

let ws = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_DELAY = 30000;

const getReconnectDelay = () =>
    Math.min(1000 * Math.pow(2, reconnectAttempts), MAX_RECONNECT_DELAY);

export const connectWebSocket = () => {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }

    // Detach handlers before closing to prevent stale callbacks
    if (ws) {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
        ws = null;
    }

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProtocol}//${window.location.host}/api/v1/ws/live`;

    console.log(`[WS] Connecting to ${wsUrl}...`);
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        console.log("[WS] Connected to AthenaCore");
        reconnectAttempts = 0;
        useStore.getState().setConnected(true);
    };

    ws.onmessage = (event) => {
        try {
            const payload = JSON.parse(event.data);
            const store = useStore.getState();
            console.log("[WS] Received:", payload.type, payload.data);

            if (payload.type === 'new_threat') {
                store.addThreat(payload.data);
            } else if (payload.type === 'new_log') {
                store.addLog(payload.data);
            }
        } catch (e) {
            console.error("[WS] Failed to parse message:", e);
        }
    };

    ws.onclose = () => {
        ws = null;
        useStore.getState().setConnected(false);
        const delay = getReconnectDelay();
        console.log(`[WS] Disconnected. Reconnecting in ${delay}ms... (attempt ${reconnectAttempts + 1})`);
        reconnectAttempts++;
        reconnectTimer = setTimeout(connectWebSocket, delay);
    };

    ws.onerror = (err) => {
        // onclose fires automatically after onerror — don't call ws.close() here
        console.error("[WS] Error:", err);
    };
};

export const disconnectWebSocket = () => {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (ws) {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
        ws = null;
    }
    useStore.getState().setConnected(false);
};
