import { resolveCountry } from "./countries";

export type Field = "name" | "email" | "other";
export type Form = { name: string; email: string; country: string; other: string };

const CONTROL = /[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e]/;
const EMAIL = /^[^\s@<>(),;:"[\]\\]+@[^\s@.<>(),;:"[\]\\]+(\.[^\s@.<>(),;:"[\]\\]+)+$/;

/** Same rules in the browser and on the server. */
export function invalidFields(form: Form): Field[] {
  const bad: Field[] = [];
  const name = form.name.trim();
  const email = form.email.trim();
  if (name.length < 2 || name.length > 80 || CONTROL.test(name)) bad.push("name");
  if (email.length > 254 || !EMAIL.test(email) || CONTROL.test(email)) bad.push("email");
  if (!resolveCountry(form.country, form.other) || CONTROL.test(form.other)) bad.push("other");
  return bad;
}
