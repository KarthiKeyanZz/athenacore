from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi import Body
from typing import List, Any
import json

router = APIRouter()


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"[WS] Client connected. Total: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        print(f"[WS] Client disconnected. Total: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception:
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


@router.post("/broadcast_log")
async def broadcast_log(log_data: Any = Body(...)):
    await manager.broadcast({
        "type": "new_log",
        "data": log_data
    })
    return {"status": "broadcasted", "clients": len(manager.active_connections)}


@router.post("/broadcast_threat")
async def broadcast_threat(threat_data: Any = Body(...)):
    await manager.broadcast({
        "type": "new_threat",
        "data": threat_data
    })
    return {"status": "broadcasted", "clients": len(manager.active_connections)}


@router.websocket("/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
