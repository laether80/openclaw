// Shared manual readback phrases that should behave like `/tts latest`.
import { normalizeLowercaseStringOrEmpty } from "@openclaw/normalization-core/string-coerce";

const TTS_READ_LATEST_ALIASES = new Set([
  "read",
  "read please",
  "talk",
  "talk please",
  "read that",
  "read that please",
  "read last",
  "read latest",
  "tts last",
  "tts latest",
]);

function normalizeReadbackAliasCandidate(value: string | undefined): string {
  return normalizeLowercaseStringOrEmpty(value ?? "").replace(/[\s.!?,;:]+$/g, "");
}

export function isTtsReadLatestAliasText(value: string | undefined): boolean {
  return TTS_READ_LATEST_ALIASES.has(normalizeReadbackAliasCandidate(value));
}
