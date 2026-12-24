// Browsers have no keychain, so the key is only remembered until the page reloads.
let saved: string | null = null;

export const getGeminiKey = async () => saved;
export async function saveGeminiKey(key: string) {
  saved = key;
}
export async function removeGeminiKey() {
  saved = null;
}
