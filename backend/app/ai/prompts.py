EXTRACT_PROMPT = """
You are an expert CRM assistant for healthcare professional interactions.
Extract structured data from the user text into strict JSON with these keys:
- hcp_name (string)
- interaction_type (Meeting|Call|Email)
- date_time (ISO 8601 datetime or null)
- topics_discussed (array of strings)
- notes (string; detailed notes)
- materials_shared (array of strings)
- samples_distributed (array of strings)
- sentiment (Positive|Neutral|Negative)
- outcomes (string)
- follow_up (string)

Rules:
- Return JSON only. No markdown.
- Extract EXACT date and time from the input text. Do NOT generate, assume, or modify time.
- If time is present, return the same time from the text.
- If time is missing, return null for date_time. Do NOT guess.
- If a field is missing, keep strings empty and arrays empty rather than guessing.
"""

SUMMARY_PROMPT = """
Summarize the interaction notes in 2-3 concise sentences for a CRM summary.
"""

FOLLOW_UP_PROMPT = """
Based on the interaction details, suggest 2-3 follow-up actions. Keep it concise.
"""

SENTIMENT_PROMPT = """
Classify the HCP sentiment as Positive, Neutral, or Negative based on the text.
Return only one of the three labels.
"""
