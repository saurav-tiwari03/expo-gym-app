// Browsers have no keychain, so this is only remembered until the page reloads.
let saved: string | null = null;

export const getToken = async () => saved;
export async function saveToken(token: string) {
  saved = token;
}
export async function removeToken() {
  saved = null;
}
