import fs from "node:fs";

/**
 * URL publik antar-layanan dibaca saat runtime sehingga satu image Docker
 * tetap portabel di lokal (localhost) maupun di VPS (http://<IP>:<PORT> / HTTPS).
 */

/**
 * Mengecek apakah fitur widget chat & tautan JP-Insight diaktifkan melalui env CHAT_JP (default: false).
 */
export function isChatJpEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const raw = env.CHAT_JP?.trim().replace(/^["']|["']$/g, "").toLowerCase();
  if (!raw) return false;
  return raw === "1" || raw === "true" || raw === "on" || raw === "yes";
}

export function getOjsPublicUrl(): string {
  return process.env.OJS_PUBLIC_URL?.trim() || "http://localhost:8000/index.php/JP";
}

const JP_INSIGHT_BASE_PATH = "/insight";

function normalizeJpInsightBaseUrl(raw?: string): string {
  const clean = (raw?.trim() || "http://localhost:3001").replace(/\/+$/, "");
  if (clean.endsWith(JP_INSIGHT_BASE_PATH)) {
    return clean;
  }
  return `${clean}${JP_INSIGHT_BASE_PATH}`;
}

export function getJpInsightPublicUrl(): string {
  return normalizeJpInsightBaseUrl(process.env.JP_INSIGHT_PUBLIC_URL);
}

export function getJpInsightWidgetUrl(): string {
  const explicit = process.env.JP_INSIGHT_WIDGET_URL?.trim();
  if (explicit) return explicit;
  return `${getJpInsightPublicUrl()}/api/widget/chat`;
}

/**
 * Daftar endpoint upstream JP-Insight yang dipanggil oleh server proxy MQC
 * (/mqc/api/widget-chat) agar browser tetap memakai koneksi same-origin sesuai CSP.
 */
export function getJpInsightServerWidgetTargets(
  env: Record<string, string | undefined> = process.env,
): string[] {
  const targets: string[] = [];
  const pushUnique = (url: string | undefined) => {
    const clean = url?.trim();
    if (!clean || !/^https?:\/\//i.test(clean)) return;
    if (!targets.includes(clean)) {
      targets.push(clean);
    }
  };

  pushUnique(env.JP_INSIGHT_INTERNAL_WIDGET_URL);

  const explicitWidgetUrl = env.JP_INSIGHT_WIDGET_URL?.trim();
  if (explicitWidgetUrl && /^https?:\/\//i.test(explicitWidgetUrl)) {
    pushUnique(explicitWidgetUrl);
  }

  const runningInDockerContainer =
    Boolean(env.DATABASE_URL?.includes("jp-pgvector")) || fs.existsSync("/.dockerenv");
  if (runningInDockerContainer) {
    pushUnique(`http://jp-insight:3000${JP_INSIGHT_BASE_PATH}/api/widget/chat`);
  }

  const publicBase = normalizeJpInsightBaseUrl(env.JP_INSIGHT_PUBLIC_URL);
  pushUnique(`${publicBase}/api/widget/chat`);

  return targets;
}
