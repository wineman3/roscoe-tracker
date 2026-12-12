import type { WrappedStats } from "./compute";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function wrappedEmail(stats: WrappedStats, recipientName: string, appUrl: string) {
  const yy = String(stats.year).slice(-2);
  const subject = `Roscoe Wrapped '${yy} is here 🐾`;
  const url = `${appUrl}/?wrapped=${stats.year}`;
  const box = "border:3px solid #000;border-radius:5px;box-shadow:4px 4px 0 #000;";

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#dfe5f2;font-family:Arial,Helvetica,sans-serif;color:#000">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto">
    <tr><td style="background:#88aaee;${box}padding:28px">
      <img src="${appUrl}/icons/cartoon_roscoe.png" width="64" height="64" alt="Roscoe" style="display:block;border:3px solid #000;border-radius:50%;background:#fff">
      <h1 style="margin:18px 0 6px;font-size:32px;line-height:1.05">Roscoe Wrapped ${stats.year}</h1>
      <p style="margin:0;font-size:16px;font-weight:bold">Hi ${escape(recipientName)}, your year of walks is ready.</p>
    </td></tr>
    <tr><td style="height:16px"></td></tr>
    <tr><td style="background:#ffd23f;${box}padding:20px">
      <div style="font-size:40px;font-weight:bold;line-height:1">${stats.roscoe.miles} miles</div>
      <div style="margin-top:6px;font-size:15px;font-weight:bold">${stats.roscoe.walks} walks${
        stats.streak ? ` · ${stats.streak.days}-day streak` : ""
      }</div>
    </td></tr>
    <tr><td style="height:20px"></td></tr>
    <tr><td align="center">
      <a href="${url}" style="display:inline-block;background:#fff;color:#000;text-decoration:none;font-size:18px;font-weight:bold;padding:14px 28px;${box}">See the whole thing →</a>
    </td></tr>
  </table>
</body></html>`;

  const text = `Roscoe Wrapped ${stats.year} is ready, ${recipientName}.\n\n${stats.roscoe.miles} miles, ${stats.roscoe.walks} walks.\n\nSee it: ${url}`;
  return { subject, html, text };
}

/** Sends through Resend's REST API; no SDK dependency. */
export async function sendEmail(to: string, msg: { subject: string; html: string; text: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.WRAPPED_FROM_EMAIL, to, ...msg }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
