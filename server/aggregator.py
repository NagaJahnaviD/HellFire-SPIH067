"""Risk score aggregation for ShieldSense."""

MAX_SIGNAL_WEIGHT = 2.0


def aggregate_signals(signals: list[dict]) -> dict:
    triggered = [signal for signal in signals if signal["triggered"]]
    total_weight = sum(signal["weight"] for signal in triggered)
    score = min(100, round((total_weight / MAX_SIGNAL_WEIGHT) * 100))
    verdict = "Safe" if score < 30 else "Suspicious" if score <= 70 else "Dangerous"
    return {"score": score, "verdict": verdict, "signals": triggered}
