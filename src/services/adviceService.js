const ADVICE_API = import.meta.env.VITE_ADVICE_API;

/**
 * Fetches a random learning tip from the Advice Slip API.
 * Docs: https://api.adviceslip.com
 * Returns: string (the advice text)
 */
export async function fetchDailyTip() {
  const res = await fetch(ADVICE_API, { cache: "no-cache" });
  if (!res.ok) throw new Error("Failed to fetch tip");
  const data = await res.json();
  return data.slip.advice;
}
