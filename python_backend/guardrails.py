"""
Python guardrails for PII detection and content moderation.
"""

import re
import os


class PIIDetector:
    """Detect and redact PII from text"""

    PATTERNS = {
        "EMAIL": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        "PHONE": r"(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}",
        "SSN": r"\d{3}-\d{2}-\d{4}",
        "CREDIT_CARD": r"\b(?:\d{4}[-\s]?){3}\d{4}\b",
    }

    @staticmethod
    def redact(text: str) -> tuple[str, list]:
        """
        Redact PII from text.
        
        Returns:
            tuple: (redacted_text, detections)
        """
        redacted = text
        detections = []

        for pii_type, pattern in PIIDetector.PATTERNS.items():
            matches = re.finditer(pattern, text)
            for match in matches:
                detections.append(
                    {
                        "type": pii_type,
                        "original": match.group(),
                        "start": match.start(),
                        "end": match.end(),
                    }
                )
                redacted = redacted.replace(
                    match.group(), f"[REDACTED-{pii_type}]"
                )

        return redacted, detections


class ContentModerator:
    """Content moderation for safety"""

    @staticmethod
    def moderate(text: str) -> dict:
        """
        Moderate content for harmful material.
        
        TODO: Integrate with external moderation service or Claude API
        """
        return {
            "passed": True,
            "flags": [],
            "reason": "",
        }


def apply_guardrails(text: str) -> dict:
    """Apply all guardrails to text"""
    redacted, pii_detections = PIIDetector.redact(text)
    moderation = ContentModerator.moderate(redacted)

    return {
        "original": text,
        "redacted": redacted,
        "pii_detections": pii_detections,
        "moderation": moderation,
        "passed": moderation["passed"],
    }
