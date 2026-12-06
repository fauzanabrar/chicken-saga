// The "segel" (seal) tokens a Kekkai code is built from — chicken-themed so the
// game reads as its own thing, not a Ninja Saga clone. Colors/emoji are
// placeholders for real sprites later; the id is what the engine reasons about.

export interface Token {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

export const TOKENS: Token[] = [
  { id: 'telur', label: 'Telur', emoji: '🥚', color: '#f1f5f9' },
  { id: 'bulu', label: 'Bulu', emoji: '🪶', color: '#38bdf8' },
  { id: 'jengger', label: 'Jengger', emoji: '🐔', color: '#ef4444' },
  { id: 'jagung', label: 'Jagung', emoji: '🌽', color: '#facc15' },
  { id: 'cacing', label: 'Cacing', emoji: '🪱', color: '#f472b6' },
  { id: 'padi', label: 'Padi', emoji: '🌾', color: '#22c55e' },
];

export const TOKEN_IDS: string[] = TOKENS.map((t) => t.id);

const TOKEN_BY_ID = new Map(TOKENS.map((t) => [t.id, t]));

export function getToken(id: string): Token | undefined {
  return TOKEN_BY_ID.get(id);
}
