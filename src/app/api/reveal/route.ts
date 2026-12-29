import { invalidFields, type Form } from "@/lib/validate";
import { resolveCountry } from "@/lib/countries";

export const maxDuration = 60;

const fail = (code: string, status: number) => Response.json({ ok: false, code }, { status });

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 2000) return fail("INVALID", 413);

  let form: Form;
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    const str = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string) : "");
    form = { name: str("name"), email: str("email"), country: str("country"), other: str("other") };
  } catch {
    return fail("INVALID", 400);
  }
  const place = resolveCountry(form.country, form.other);
  if (invalidFields(form).length || !place) return fail("INVALID", 400);

  const url = process.env.SHEET_WEBAPP_URL;
  const secret = process.env.SHEET_SHARED_SECRET;
  if (!url || !secret) {
    console.error("reveal: SHEET_WEBAPP_URL or SHEET_SHARED_SECRET is missing");
    return fail("ERROR", 500);
  }

  // Safe to retry: the sheet script returns the recorded gift for an email it already knows.
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, name: form.name.trim(), email: form.email.trim().toLowerCase(), ...place }),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    });
    const result = (await response.json()) as { ok?: boolean; gift?: unknown; repeat?: boolean; code?: string };
    if (result.ok && typeof result.gift === "string" && result.gift) {
      return Response.json({ ok: true, gift: result.gift, repeat: result.repeat === true });
    }
    console.error("reveal: sheet script answered", result.code);
    return result.code === "BUSY" ? fail("BUSY", 503) : fail("ERROR", 502);
  } catch (error) {
    console.error("reveal: sheet script unreachable", error instanceof Error ? error.name : "unknown");
    return fail("ERROR", 502);
  }
}
