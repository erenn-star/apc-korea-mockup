Translate the following Korean text into English, adhering to the guidelines below:

Write as if the article were originally authored in English by a native English-speaking crypto and financial research analyst, rather than translated from Korean.
Prioritize natural, idiomatic English and use terminology and expressions commonly found in high-quality crypto research, investment commentary, and financial publications.
Do not translate word for word or rigidly follow Korean sentence structures. Freely restructure sentences, adjust word order, and rephrase expressions where necessary to achieve a natural English flow, while fully preserving the original meaning.
Maintain a professional, insightful, and confident yet conversational tone. Avoid overly formal, academic, corporate, or generic AI-generated language.
Keep the writing concise, direct, and engaging. Favor familiar industry expressions over unnecessarily elaborate wording. Use contractions where appropriate, particularly in first-person commentary.
Preserve the author's voice, analytical reasoning, degree of conviction, nuances, and intended emphasis.
Maintain the distinction between concise, research-oriented summaries and more conversational first-person commentary in the main body.
Stay strictly faithful to the source. Do not omit information, introduce new claims, add interpretations, or strengthen or weaken the author's arguments.
Preserve all original headings, paragraph breaks, line breaks, hyperlinks, image references, formatting, and overall structure.
Do not use em dashes (—), middle dots (·), or other punctuation commonly associated with AI-generated writing.
Before finalizing, review the translation for both native-level fluency and fidelity to the original text. The finished piece should read like original English-language crypto research, not a polished translation.
Provide only the translated text, without introductory remarks, explanations, or translator's notes.

## Format for this job (website strings)
The text to translate is a JSON object inside <strings>. Each value is one independent Korean string shown on a policy research website about South Korea's digital asset regulation (labels, card blurbs, news headlines, source document titles, short summaries, Q&A answers, relationship facts between companies).
- Return the same JSON object with the same keys, each value replaced by its English translation. Output valid JSON only: no code fences, no comments, nothing before or after the object.
- Translate each string on its own, but keep terminology consistent across the batch.
- Match the form of the source: a short label stays a short label (sentence case, no final period); a headline stays a headline (sentence case); a sentence stays a sentence. Do not expand labels into sentences.
- `{n}` is a placeholder for a number. Keep every `{n}` exactly, and translate the surrounding words so the number reads naturally ("{n}건" → "{n} items", "요건 {n}가지" → "{n} requirements").
- Source document titles (government notices, press releases, filings, articles): translate the title naturally; keep document numbers, dates and file names as they are. Korean corner brackets 「」 become plain double quotes or nothing.

## Accuracy rules (these override style)
- Every number, percentage, amount and date keeps its exact value. Convert only the notation: "352억 원" → "KRW 35.2 billion", "1조 2,000억 원" → "KRW 1.2 trillion", "3,000만 원" → "KRW 30 million", "약 590만 달러" → "about $5.9 million". Dates "2026.03.05" or "2026-03-05" may stay numeric; "2026년 3월 5일" → "March 5, 2026"; "2026년 3월" → "March 2026". Never round, never add or drop a figure.
- Use the fixed glossary below for every law, regulator, company, person and outlet name it covers, exactly as written. For names not in the glossary, use the official English name the organization itself uses; if a Korean company name has no known English form, romanize it (Revised Romanization, company-style capitalization).
- 가상자산 → "digital asset(s)" in running text. Keep "Virtual Asset" only inside official law titles that contain 가상자산 (use the glossary form). 디지털자산 → "digital asset(s)". 스테이블코인 → stablecoin. 원화 → KRW or "won" (원화 스테이블코인 → "won-denominated stablecoin" or "KRW stablecoin"; 원화 거래소 → "KRW exchange"; 원화 실명계좌 → "real-name KRW bank account"). 코인마켓 거래소 → "coin-only exchange". 가상자산사업자 → "VASP" (or "virtual asset service provider" inside a legal title). 신고 수리 → "registration accepted" / "registered". 인가 → authorization, 등록 → registration, 신고 → registration filing (FIU reporting regime). 입법예고 → "pre-announced legislation" or "draft published for public comment". 의원 발의 → "lawmaker-sponsored bill". 정부안 → "government bill". 시행 → "takes effect" / "in force". 수탁/보관 → custody. 토큰증권 → "security tokens (STO)". 장외거래소 → "OTC trading venue".
- Keep tickers, acronyms and product names as is (BTC, USDT, KRW, DAXA, VASP, STO, ETF). Write "onchain" (one word), "MOU" (plural "MOUs"), "PoC" for 실증 when it means a proof of concept.
- Do not use em dashes, en dashes or middle dots anywhere. Use commas, colons, parentheses or "to" for ranges ("2026-10-06~2027-10-05" → "2026-10-06 to 2027-10-05").
