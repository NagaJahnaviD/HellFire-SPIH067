from __future__ import annotations

from datetime import datetime, timezone

from flask import Flask, jsonify, request
from flask_cors import CORS

from aggregator import aggregate_signals
from analyzers import check_baseline_deviation, text_signals, url_signals
from explainer import generate_explanation

app = Flask(__name__)
CORS(app)
scans: list[dict] = []


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/history")
def history():
    return jsonify(scans)


@app.post("/api/scan")
def scan():
    payload = request.get_json(silent=True) or {}
    scan_type = payload.get("type")
    content = payload.get("content", "")
    user = payload.get("user")
    if scan_type not in {"url", "text"} or not isinstance(content, str) or not content.strip() or user not in {"userA", "userB"}:
        return jsonify({"error": "type (url|text), non-empty content, and user (userA|userB) are required"}), 400

    signals = url_signals(content) if scan_type == "url" else text_signals(content)
    signals.extend(check_baseline_deviation(content, user))
    result = aggregate_signals(signals)
    result.update({
        "type": scan_type,
        "content": content,
        "user": user,
        "explanation": generate_explanation(result["signals"], result["verdict"]),
        "action": {"Safe": "none", "Suspicious": "warn", "Dangerous": "quarantine"}[result["verdict"]],
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })
    scans.insert(0, result)
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
