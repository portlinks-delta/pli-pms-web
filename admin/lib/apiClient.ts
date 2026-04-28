/* admin/lib/apiClient.ts – Cookie‑only Silent Refresh */

type RefreshResponse = {
  success: boolean;
  accessToken: string; // not used for header, only for completeness
  session: any;
};

let isRefreshing = false;
let refreshQueue: ((token: string) => void)[] = [];

function triggerLogout() {
  window.dispatchEvent(new CustomEvent('auth:logout'));
}

export async function apiClient(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const config: RequestInit = {
    ...options,
    credentials: options.credentials || 'include',
  };

  let response = await fetch(url, config);

  // ----- 401 handling -----
  if (response.status === 401 && !url.includes('/api/auth/refresh')) {
    // First request that sees 401 starts refresh
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshRes = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (refreshRes.ok) {
          const data: RefreshResponse = await refreshRes.json();
          // Backend already set new access‑token cookie
          refreshQueue.forEach(cb => cb(data.accessToken));
          refreshQueue = [];
          isRefreshing = false;
          // retry original request (cookies now contain fresh token)
          return fetch(url, config);
        } else {
          // refresh failed → logout
          triggerLogout();
          return response;
        }
      } catch (_) {
        triggerLogout();
        return response;
      }
    }
    // Other concurrent requests wait in queue
    return new Promise<Response>(resolve => {
      refreshQueue.push(() => {
        resolve(fetch(url, config));
      });
    });
  }

  // Normal response
  return response;
}
