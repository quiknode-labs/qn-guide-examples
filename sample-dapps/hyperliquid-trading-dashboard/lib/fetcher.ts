// SWR fetcher. A failed API route throws with its status and body, so the error state can show it.
export async function fetcher(url: string) {
  const r = await fetch(url);
  if (!r.ok) {
    const body = (await r.text()).trim();
    throw new Error(`${r.status} ${r.statusText} from ${url.split("?")[0]}${body ? `: ${body.slice(0, 300)}` : ""}`);
  }
  return r.json();
}
