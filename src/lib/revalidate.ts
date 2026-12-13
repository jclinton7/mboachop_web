/**
 * @module revalidate
 * @unit Unit 1 — The Web Platform and RIA Architecture (RIA 305)
 * @exercise Exercise 4 (ex04): HTTP Cache Revalidation with `ETag`
 *
 * Demonstrates conditional HTTP requests using `If-None-Match` and `304 Not Modified`
 * to avoid re-downloading unchanged JSON payloads.
 */

/**
 * Checks whether a cached resource identified by `etag` is still fresh on the server.
 *
 * Step 1: Send a GET request with the `If-None-Match` header set to the cached `etag`.
 * Step 2: Return `true` when the server responds with `304 Not Modified` (empty body),
 *         or `false` when it responds with `200 OK` and a newer representation.
 *
 * @param url - Resource URL to revalidate.
 * @param etag - Previously received `ETag` header value.
 * @param fetchFn - Fetch implementation (injectable for testing).
 * @returns `true` if the cached copy is still current (`304`), `false` otherwise.
 */
export async function isStillFresh(
  url: string,
  etag: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  // Send conditional request header so the server can short-circuit with 304.
  const response = await fetchFn(url, { headers: { "If-None-Match": etag } });
  return response.status === 304;
}
