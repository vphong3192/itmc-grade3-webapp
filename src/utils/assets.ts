/**
 * Resolves root-relative public asset paths (e.g. "/diagrams/..." or "/audio/...")
 * against Vite's configured BASE_URL so assets work both at "/" and at a subpath
 * like "/itmc-grade3-webapp/" on GitHub Pages.
 */
export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^(?:https?:|data:|blob:)/i.test(assetPath)) {
    return assetPath;
  }
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = assetPath.startsWith("/")
    ? assetPath.slice(1)
    : assetPath;
  return `${normalizedBase}${normalizedPath}`;
}
