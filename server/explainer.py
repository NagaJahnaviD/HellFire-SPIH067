"""Plain-language explanations without external services."""


def generate_explanation(signals: list[dict], verdict: str) -> str:
    if not signals:
        return "This was assessed as Safe because no configured risk signals were triggered. Continue to use normal caution before sharing sensitive information."
    evidence = [signal["evidence"].rstrip(".") for signal in signals]
    if len(evidence) == 1:
        reasons = evidence[0]
    elif len(evidence) == 2:
        reasons = f"{evidence[0]} and {evidence[1]}"
    else:
        reasons = f"{evidence[0]}, {evidence[1]}, and {len(evidence) - 2} additional signal{'s' if len(evidence) > 3 else ''}"
    action = {"Safe": "No immediate action is needed.", "Suspicious": "Avoid clicking or replying until you verify it independently.", "Dangerous": "Do not interact with it; quarantine or report it."}[verdict]
    return f"This was flagged as {verdict} because {reasons}. {action}"
