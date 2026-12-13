// Ask the server: "I still hold the version with this ETag; is it current?"
// 304 Not Modified means yes, and the body is not sent again.
export async function isStillFresh(
  url: string,
  etag: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  const response = await fetchFn(url, { headers: { "If-None-Match": etag } });
  return response.status === 304;
}
