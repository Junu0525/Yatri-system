const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function emailLayout({ heading, paragraphs = [], code, button, footer }) {
  const p = (t) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3b2a2a">${esc(t)}</p>`;
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f6efe7;font-family:Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="520" cellspacing="0" cellpadding="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#5f0a14;padding:20px 28px;color:#e9b866;font-size:18px;letter-spacing:1px;font-family:Georgia,serif">Digital Moksha Yatra</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;color:#5f0a14;font-family:Georgia,serif">${esc(heading)}</h1>
${paragraphs.map(p).join("")}
${code ? `<div style="margin:18px 0;padding:16px;text-align:center;background:#faf0e3;border-radius:10px;font-size:32px;font-weight:700;letter-spacing:10px;color:#5f0a14">${esc(code)}</div>` : ""}
${button ? `<p style="margin:22px 0"><a href="${esc(button.url)}" style="display:inline-block;padding:12px 26px;background:#5f0a14;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600">${esc(button.label)}</a></p>` : ""}
${footer ? `<p style="margin:22px 0 0;font-size:12px;line-height:1.5;color:#8a7a7a">${esc(footer)}</p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
}
