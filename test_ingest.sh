#!/bin/bash
# AthenaCore - Log Ingestion Test Script
# Run this AFTER containers are up: sudo docker compose up -d

BACKEND="http://localhost:8000"

echo "============================================"
echo "  AthenaCore - Pipeline Test"
echo "============================================"
echo ""

# 1. Health Check
echo "➜ [1/5] Health Check..."
curl -s "$BACKEND/health" | python3 -m json.tool
echo ""

# 2. Normal traffic (should NOT trigger alert)
echo "➜ [2/5] Sending normal traffic..."
curl -s -X POST "$BACKEND/api/v1/logs/" \
     -H "Content-Type: application/json" \
     -d '{
          "source_ip": "192.168.1.50",
          "destination_ip": "10.0.0.1",
          "port": 443,
          "protocol": "HTTPS",
          "payload_size": 1024,
          "request_data": {"method": "GET", "path": "/dashboard"}
         }' | python3 -m json.tool
echo ""

# 3. DDoS attack (payload_size > 10000 triggers anomaly)
echo "➜ [3/5] Simulating DDoS attack (25KB payload)..."
curl -s -X POST "$BACKEND/api/v1/logs/" \
     -H "Content-Type: application/json" \
     -d '{
          "source_ip": "10.0.0.99",
          "destination_ip": "10.0.0.1",
          "port": 80,
          "protocol": "TCP",
          "payload_size": 25000,
          "request_data": {"method": "POST", "body": "flood"}
         }' | python3 -m json.tool
echo ""

# 4. SQL Injection
echo "➜ [4/5] Simulating SQL Injection..."
curl -s -X POST "$BACKEND/api/v1/logs/" \
     -H "Content-Type: application/json" \
     -d '{
          "source_ip": "203.0.113.45",
          "destination_ip": "10.0.0.5",
          "port": 443,
          "protocol": "HTTPS",
          "payload_size": 500,
          "request_data": {"query": "SELECT * FROM users WHERE id=1 OR 1=1--"}
         }' | python3 -m json.tool
echo ""

# 5. RDP Brute Force
echo "➜ [5/5] Simulating RDP Brute Force..."
curl -s -X POST "$BACKEND/api/v1/logs/" \
     -H "Content-Type: application/json" \
     -d '{
          "source_ip": "45.33.32.156",
          "destination_ip": "10.0.0.1",
          "port": 3389,
          "protocol": "RDP",
          "payload_size": 1500,
          "request_data": {"user": "admin", "attempts": 50}
         }' | python3 -m json.tool
echo ""

echo "============================================"
echo "  Done! Check the dashboard at:"
echo "  http://localhost:5173"
echo ""
echo "  Check Celery logs:"
echo "  sudo docker logs athenacore-celery -f"
echo "============================================"
