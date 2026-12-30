export function siteUrl(request?: Request) {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "";
  if (env) return env;
  const origin = request?.headers.get("origin")?.replace(/\/$/, "") || "";
  if (origin) return origin;
  return "http://localhost:8765";
}

export function emailProvider() {
  const key = process.env.BREVO_API_KEY?.trim() || "";
  const from = process.env.EMAIL_FROM?.trim() || "";
  if (key && from) return { tipo: "brevo" as const, key, from };
  return null;
}

export function emailsValidos(lista: string[]) {
  const set = new Set<string>();
  for (const raw of lista) {
    const email = raw.trim().toLowerCase();
    if (email.includes("@") && email.includes(".")) set.add(email);
  }
  return [...set];
}

export async function enviarUmEmail(para: string, assunto: string, html: string, extra?: { text: string; headers: Record<string, string> }) {
  const provider = emailProvider();
  if (!provider) throw new Error("O envio de correio ainda não está configurado no servidor.");

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": provider.key,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "TV Sucesso", email: provider.from },
      to: [{ email: para }],
      subject: assunto,
      htmlContent: html,
      ...(extra && { textContent: extra.text, headers: extra.headers }),
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err.slice(0, 180) || `Correio ${res.status}`);
  }
}
