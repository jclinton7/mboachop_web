// A fetch that answers from a table of URLs, like a tiny server.
import { readProjectFile } from "../helpers.ts";

export type Route = () => Response | Promise<Response>;

export function fakeFetch(routes: Record<string, Route>): typeof fetch {
  return async (input) => {
    const route = routes[String(input)];
    if (!route) throw new TypeError("fetch failed"); // as a dead network
    return route();
  };
}

export const jsonFile = (name: string): Route => () =>
  new Response(readProjectFile(`public/data/${name}`), {
    headers: { "Content-Type": "application/json" },
  });
