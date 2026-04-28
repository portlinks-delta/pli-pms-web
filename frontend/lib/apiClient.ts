/**
 * apiClient.ts
 * Centralized Fetch Wrapper with Request Queuing and Collapsing
 * Implements Silent Refresh and In-Memory Access Token Management
 */

type RefreshResponse = {
  success: boolean;
  accessToken: string;
  session: any;
};

let accessToken: string | null = null;
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

/**
 * Update the in-memory access token
 */
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

/**
 * Get the current access token
 */
export const getAccessToken = () => accessToken;

/**
 * Add a callback to be executed after a successful refresh
 */
const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

/**
 * Execute all queued callbacks with the new token
 */
const onRefreshed = (token: string) => {
  refreshSubscribers.map((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * Main Fetch Wrapper
 */
export async function apiClient(url: string, options: RequestInit = {}): Promise<Response> {
  // 1. Attach Access Token if available
  const headers = new Headers(options.headers || {});
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  // Ensure credentials are included for HttpOnly Refresh Token cookie
  const config: RequestInit = {
    ...options,
    headers,
    credentials: options.credentials || "include",
  };

  try {
    let response = await fetch(url, config);

    // 2. Handle 401 Unauthorized
    if (response.status === 401 && !url.includes("/api/auth/refresh")) {
      if (!isRefreshing) {
        isRefreshing = true;
        
        try {
          const refreshRes = await fetch("/api/auth/refresh", {
            method: "POST",
            credentials: "include",
          });

          if (refreshRes.ok) {
            const data: RefreshResponse = await refreshRes.json();
            const newToken = data.accessToken;
            setAccessToken(newToken);
            onRefreshed(newToken);
            isRefreshing = false;
            
            // Retry the original request
            headers.set("Authorization", `Bearer ${newToken}`);
            return await fetch(url, { ...config, headers });
          } else {
            // Refresh failed (e.g. refresh token expired)
            setAccessToken(null);
            isRefreshing = false;
            // Optionally trigger a logout event here
            window.dispatchEvent(new CustomEvent("auth:logout"));
            return response;
          }
        } catch (error) {
          isRefreshing = false;
          setAccessToken(null);
          return response;
        }
      }

      // 3. Queue the request if a refresh is already in progress
      return new Promise<Response>((resolve) => {
        subscribeTokenRefresh((token) => {
          headers.set("Authorization", `Bearer ${token}`);
          resolve(fetch(url, { ...config, headers }));
        });
      });
    }

    return response;
  } catch (error) {
    throw error;
  }
}
