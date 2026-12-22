import {useEffect, useState} from 'react';

const LOCAL_APK_PATH = '/stora.apk';
const ENV_APK_URL = (
  (import.meta.env.VITE_APK_DOWNLOAD_URL as string | undefined) ?? ''
).trim();

function isValidApkUrl(value: string): boolean {
  return (
    value.startsWith('https://') ||
    value.startsWith('http://') ||
    value.startsWith('/')
  );
}

let cachedProbePromise: Promise<string | null> | null = null;
let cachedResolvedUrl: string | null | undefined = undefined;

async function probeLocalApk(): Promise<string | null> {
  try {
    const res = await fetch(LOCAL_APK_PATH, {
      method: 'HEAD',
      cache: 'no-store',
    });
    if (!res.ok) return null;

    const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
    // Ignore SPA HTML fallbacks when /stora.apk does not actually exist
    if (contentType.includes('text/html')) return null;

    const lengthHeader = res.headers.get('content-length');
    if (lengthHeader !== null) {
      const bytes = Number(lengthHeader);
      if (Number.isFinite(bytes) && bytes < 1024) return null;
    }

    return LOCAL_APK_PATH;
  } catch {
    return null;
  }
}

export function triggerDirectApkDownload(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Stora.apk';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function useApkDownload() {
  const configuredUrl = isValidApkUrl(ENV_APK_URL) ? ENV_APK_URL : null;

  const [apkUrl, setApkUrl] = useState<string | null>(
    configuredUrl ?? (cachedResolvedUrl !== undefined ? cachedResolvedUrl : null)
  );

  useEffect(() => {
    if (configuredUrl) {
      setApkUrl(configuredUrl);
      return;
    }
    if (cachedResolvedUrl !== undefined) {
      setApkUrl(cachedResolvedUrl);
      return;
    }

    let active = true;
    if (!cachedProbePromise) {
      cachedProbePromise = probeLocalApk().then((url) => {
        cachedResolvedUrl = url;
        return url;
      });
    }

    void cachedProbePromise.then((url) => {
      if (active) setApkUrl(url);
    });

    return () => {
      active = false;
    };
  }, [configuredUrl]);

  return {
    apkUrl,
    isDirectApkReady: Boolean(apkUrl),
    downloadApk: () => {
      if (!apkUrl) return false;
      triggerDirectApkDownload(apkUrl);
      return true;
    },
  };
}
