"""Deterministic phishing-risk signals used by the ShieldSense demo API."""

from __future__ import annotations

import re
from urllib.parse import urlparse


BRAND_DOMAINS = [
    # Payment / Finance
    "paypal.com", "chase.com", "bankofamerica.com", "wellsfargo.com",
    "americanexpress.com", "citibank.com", "hsbc.com", "stripe.com",
    "venmo.com", "cashapp.com", "coinbase.com", "revolut.com",

    # Tech / Cloud
    "microsoft.com", "google.com", "apple.com", "amazon.com",
    "dropbox.com", "docusign.com", "adobe.com", "salesforce.com",
    "zoom.us", "slack.com", "notion.so", "github.com",

    # Social / Communication
    "facebook.com", "instagram.com", "linkedin.com", "twitter.com",
    "whatsapp.com", "telegram.org", "snapchat.com", "tiktok.com",

    # Retail / Delivery
    "netflix.com", "walmart.com", "target.com", "ebay.com",
    "fedex.com", "ups.com", "dhl.com", "usps.com",

    # Indian services (useful if your demo/jury is India-based)
    "irctc.co.in", "sbi.co.in", "hdfcbank.com", "icicibank.com",
    "paytm.com", "phonepe.com", "flipkart.com", "swiggy.com", "zomato.com",
]

SUSPICIOUS_TLDS = {
    "zip", "top", "xyz", "click", "work", "info",
    "loan", "gq", "tk", "cf", "ml", "ga",       # commonly free/abused TLDs
    "biz", "cam", "surf", "cyou", "monster", "rest",
}

URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly",
    "is.gd", "buff.ly", "rebrand.ly", "cutt.ly", "shorturl.at",
    "tiny.cc", "s.id", "lnkd.in",
}

KNOWN_SENDERS = {
    "userA": [
        "billing@vendor.com",
        "support@realpartner.com",
        "notifications@github.com",
        "hr@mycompany.com",
        "no-reply@zoom.us",
    ],
    "userB": [],  # new/cold-start user, intentionally empty for the baseline demo
}


def _signal(rule_id: str, triggered: bool, weight: float, evidence: str) -> dict:
    return {"rule_id": rule_id, "triggered": triggered, "weight": weight, "evidence": evidence}


def _distance(left: str, right: str) -> int:
    """Small dependency-free Levenshtein implementation."""
    if len(left) < len(right):
        left, right = right, left
    previous = list(range(len(right) + 1))
    for index, left_character in enumerate(left, 1):
        current = [index]
        for other_index, right_character in enumerate(right, 1):
            current.append(min(
                current[-1] + 1,
                previous[other_index] + 1,
                previous[other_index - 1] + (left_character != right_character),
            ))
        previous = current
    return previous[-1]


def _host(content: str) -> str:
    candidate = content.strip()
    if "://" not in candidate:
        candidate = f"https://{candidate}"
    return (urlparse(candidate).hostname or "").lower().rstrip(".")


def check_lookalike_domain(content: str) -> dict:
    host = _host(content)
    labels = host.split(".")
    registrable = ".".join(labels[-2:]) if len(labels) >= 2 else host
    closest = min(BRAND_DOMAINS, key=lambda brand: _distance(registrable, brand))
    distance = _distance(registrable, closest)
    triggered = 0 < distance <= 3
    evidence = f"{host} closely resembles {closest}" if triggered else "No known-brand lookalike domain detected"
    return _signal("url_lookalike_domain", triggered, 0.6, evidence)


def check_ip_literal_url(content: str) -> dict:
    host = _host(content)
    triggered = bool(re.fullmatch(r"(?:\d{1,3}\.){3}\d{1,3}", host))
    return _signal("url_ip_literal", triggered, 0.6, "The link uses an IP address instead of a domain name" if triggered else "No IP-literal URL detected")


def check_suspicious_tld(content: str) -> dict:
    host = _host(content)
    tld = host.rsplit(".", 1)[-1] if "." in host else ""
    triggered = tld in SUSPICIOUS_TLDS
    return _signal("url_suspicious_tld", triggered, 0.35, f"The .{tld} top-level domain is often abused" if triggered else "No suspicious top-level domain detected")


def check_url_shortener(content: str) -> dict:
    host = _host(content)
    triggered = host in URL_SHORTENERS or any(host.endswith(f".{shortener}") for shortener in URL_SHORTENERS)
    return _signal("url_shortener", triggered, 0.3, f"The shortened URL hides its destination ({host})" if triggered else "No URL shortener detected")


def check_urgency_phrases(content: str) -> dict:
    phrases = ["act now", "account suspended", "verify immediately", "within 24 hours", "urgent action required", "click here immediately", "your account will be locked", "confirm your identity", "limited time", "avoid suspension"]
    found = [phrase for phrase in phrases if phrase in content.lower()]
    return _signal("text_urgency", bool(found), 0.3, f"Urgency language was detected: {', '.join(found[:2])}" if found else "No urgency language detected")


def _sender(content: str) -> str | None:
    match = re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", content, re.IGNORECASE)
    return match.group(0).lower() if match else None


def check_mismatched_sender_brand(content: str) -> dict:
    sender = _sender(content)
    lowered = content.lower()
    mentioned = [brand.split(".")[0] for brand in BRAND_DOMAINS if brand.split(".")[0] in lowered]
    sender_domain = sender.split("@", 1)[1] if sender else ""
    triggered = bool(sender and mentioned and not any(brand in sender_domain for brand in mentioned))
    evidence = f"Sender {sender} does not match the referenced {mentioned[0]} brand" if triggered else "No sender/brand mismatch detected"
    return _signal("text_sender_brand_mismatch", triggered, 0.4, evidence)


def check_generic_greeting(content: str) -> dict:
    greetings = ["dear customer", "dear user", "dear valued customer"]
    greeting = next((item for item in greetings if item in content.lower()), None)
    return _signal("text_generic_greeting", bool(greeting), 0.15, f"Generic greeting detected: {greeting.title()}" if greeting else "No generic greeting detected")


def check_credential_payment_request(content: str) -> dict:
    phrases = ["enter your password", "verify your account", "wire transfer", "send payment", "confirm your card details"]
    found = [phrase for phrase in phrases if phrase in content.lower()]
    return _signal("text_credential_payment_request", bool(found), 0.4, f"The message requests sensitive action: {', '.join(found[:2])}" if found else "No credential or payment request detected")


def check_baseline_deviation(content: str, user: str) -> list[dict]:
    """Flag unfamiliar senders and risky requests from otherwise familiar senders."""
    sender = _sender(content)
    known = KNOWN_SENDERS.get(user, [])
    signals = []
    if sender and sender not in known:
        signals.append(_signal("baseline_unknown_sender", True, 0.5, f"{sender} is not a known sender for {user}"))
    else:
        signals.append(_signal("baseline_unknown_sender", False, 0.5, "Sender matches this user's baseline"))

    risky_request = any(phrase in content.lower() for phrase in ["enter your password", "verify your account", "wire transfer", "send payment", "confirm your card details"])
    known_and_risky = bool(sender and sender in known and risky_request)
    signals.append(_signal("baseline_atypical_known_sender_request", known_and_risky, 0.3, f"Known sender {sender} made an atypical credential or payment request" if known_and_risky else "No atypical request from a known sender"))
    return signals


def url_signals(content: str) -> list[dict]:
    return [check_lookalike_domain(content), check_ip_literal_url(content), check_suspicious_tld(content), check_url_shortener(content)]


def text_signals(content: str) -> list[dict]:
    return [check_urgency_phrases(content), check_mismatched_sender_brand(content), check_generic_greeting(content), check_credential_payment_request(content)]
