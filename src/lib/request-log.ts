// A tiny "Network tab" for tests and scripts: wrap fetch, record each
// exchange as one line you can print or assert on.
export interface Exchange {
  method: string;
  path: string;
  status: number;
  type: string;
  bytes: number;
}

export function recordingFetch(
  log: Exchange[],
  fetchFn: typeof fetch = fetch,
): typeof fetch {
  return async (input, init) => {
    const response = await fetchFn(input, init);
    const body = await response.clone().arrayBuffer();
    log.push({
      method: init?.method ?? "GET",
      path: new URL(response.url).pathname,
      status: response.status,
      type: response.headers.get("Content-Type") ?? "",
      bytes: body.byteLength,
    });
    return response;
  };
}

export function formatExchange(e: Exchange): string {
  return `${e.method} ${e.path} -> ${e.status} ${e.type} (${e.bytes} B)`;
}
