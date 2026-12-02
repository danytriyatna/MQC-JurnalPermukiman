export const MQC_BASE_PATH = "/mqc";
export const MQC_AUTH_BASE_PATH = `${MQC_BASE_PATH}/api/auth`;

/**
 * Prefixes an app-relative URL path (e.g. `/api/...` or static asset `/...`)
 * with the MQC Next.js `basePath` without double-prefixing.
 */
export function withMqcBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === MQC_BASE_PATH || normalized.startsWith(`${MQC_BASE_PATH}/`)) {
    return normalized;
  }
  return `${MQC_BASE_PATH}${normalized}`;
}
