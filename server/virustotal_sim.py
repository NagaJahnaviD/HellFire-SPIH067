"""Local threat-intelligence lookup used by the ShieldSense demo."""

from __future__ import annotations

import re
import time
from urllib.parse import urlparse


# TODO: Replace or extend these demo domains with the exact live-demo lookalikes.
KNOWN_MALICIOUS = {
    "secure-docs-review.com": 47,
    "paypal-account-verify.top": 52,
    "microsoft-login-alert.xyz": 44,
    "google-security-check.click": 49,
    "apple-id-confirmation.work": 41,
    "netflix-billing-update.info": 46,
    "docusign-review-center.zip": 50,
    "amazon-delivery-notice.top": 43,
    "chase-secure-message.xyz": 48,
}
KNOWN_CLEAN = {"google.com", "github.com", "microsoft.com", "paypal.com"}


def _hostname(value: str) -> str:
    """Extract a hostname from a URL or a bare domain in submitted content."""
    match = re.search(r"(?:https?://)?(?:www\.)?[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?:/[^\s]*)?", value, re.IGNORECASE)
    if not match:
        return ""
    candidate = match.group(0).rstrip(".,;:!?)\]}\"")
    if "://" not in candidate:
        candidate = f"https://{candidate}"
    return (urlparse(candidate).hostname or "").lower().removeprefix("www.").rstrip(".")


def check_threat_intel(url: str) -> dict:
    """Return a stable threat-intelligence result after a realistic lookup delay."""
    time.sleep(0.7)
    domain = _hostname(url)
    if domain in KNOWN_MALICIOUS:
        detection_count = KNOWN_MALICIOUS[domain]
        return {
            "rule_id": "threat_intel_check",
            "triggered": True,
            "weight": 0.9,
            "evidence": f"Flagged as malicious by {detection_count} of 70 security vendors",
            "detectionCount": detection_count,
            "source": "Threat Intelligence Network",
        }
    if domain in KNOWN_CLEAN:
        return {
            "rule_id": "threat_intel_check",
            "triggered": False,
            "weight": 0,
            "evidence": "No detections — clean across 70 security vendors",
            "detectionCount": 0,
            "source": "Threat Intelligence Network",
        }
    return {
        "rule_id": "threat_intel_check",
        "triggered": False,
        "weight": 0,
        "evidence": "Not yet indexed by threat intelligence — relying on behavioral analysis",
        "detectionCount": None,
        "source": "Threat Intelligence Network",
    }
