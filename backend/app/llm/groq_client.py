import os
from app.core.config import settings
from app.llm.prompt_templates import THREAT_EXPLANATION_PROMPT


class GroqClient:
    def __init__(self):
        self._client = None
        self._enabled = bool(settings.GROQ_API_KEY)
        if self._enabled:
            print("[Groq] API key found. Client will initialize on first use.")
        else:
            print("[Groq] No API key. LLM explanations disabled.")

    def _get_client(self):
        """Lazy-initialize the Groq client on first actual use."""
        if self._client is None and self._enabled:
            try:
                from groq import Groq
                self._client = Groq(api_key=settings.GROQ_API_KEY)
                print("[Groq] Client initialized successfully.")
            except Exception as e:
                print(f"[Groq] Failed to initialize client: {e}")
                self._enabled = False
        return self._client

    def explain_threat(self, threat_data: dict) -> str:
        if not self._enabled:
            return "Groq API key not configured. Cannot generate explanation."

        client = self._get_client()
        if client is None:
            return "Groq client failed to initialize."

        prompt = THREAT_EXPLANATION_PROMPT.format(
            threat_type=threat_data.get("threat_type", "Unknown"),
            severity=threat_data.get("severity", "Unknown"),
            anomaly_score=threat_data.get("anomaly_score", 0.0),
            log_data=str(threat_data.get("log_data", {})),
        )

        try:
            chat_completion = client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model="llama-3.3-70b-versatile",
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            print(f"[Groq] API call failed: {e}")
            return f"LLM error: {str(e)}"
