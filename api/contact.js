const DEFAULT_TO_EMAIL = "kevin104@naver.com";
const RESEND_ENDPOINT = "https://api.resend.com/emails";

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ ok: false, message: "Only POST requests are allowed." });
  }

  try {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;
    const toEmail = process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL;

    if (!apiKey || !fromEmail) {
      return res.status(500).json({
        ok: false,
        message: "메일 발송 설정이 아직 완료되지 않았습니다. Vercel 환경 변수를 확인해주세요."
      });
    }

    const payload = normalizeRequestBody(req.body);
    const fields = normalizeFields(payload.fields);
    const subject = safeText(payload.subject || `Session Inquiry from ${payload.name || "Unknown"}`, 180);
    const replyTo = extractEmail(payload.contact);
    const text = buildTextEmail({ fields, payload, toEmail });
    const html = buildHtmlEmail({ fields, payload });

    const resendResponse = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text,
        html,
        ...(replyTo ? { reply_to: replyTo } : {})
      })
    });

    const result = await resendResponse.json().catch(() => ({}));

    if (!resendResponse.ok) {
      console.error("Resend send failed", result);
      return res.status(502).json({
        ok: false,
        message: "메일 발송 서비스에서 요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요."
      });
    }

    return res.status(200).json({ ok: true, id: result.id || null });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      ok: false,
      message: "문의 전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
    });
  }
};

function normalizeRequestBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

function normalizeFields(fields) {
  if (!Array.isArray(fields)) return [];
  return fields
    .map((field) => ({
      label: safeText(field?.label, 120),
      value: safeText(field?.value, 4000)
    }))
    .filter((field) => field.label);
}

function buildTextEmail({ fields, payload, toEmail }) {
  const lines = [
    "New inquiry from HYEON portfolio",
    "",
    ...fields.map((field) => `${field.label}: ${field.value || "-"}`),
    "",
    `Page: ${safeText(payload.pageUrl, 500) || "-"}`,
    `Language: ${safeText(payload.language, 20) || "-"}`,
    `Recipient: ${toEmail}`,
    `Sent at: ${new Date().toISOString()}`
  ];
  return lines.join("\n");
}

function buildHtmlEmail({ fields, payload }) {
  const rows = fields
    .map((field) => `<tr><th>${escapeHtml(field.label)}</th><td>${escapeHtml(field.value || "-")}</td></tr>`)
    .join("");
  return `<!doctype html>
<html>
  <body style="font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;color:#25231f;">
    <h2>New inquiry from HYEON portfolio</h2>
    <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:720px;">
      ${rows}
    </table>
    <p style="color:#76654d;font-size:13px;">Page: ${escapeHtml(payload.pageUrl || "-")}</p>
  </body>
</html>`;
}

function safeText(value, maxLength) {
  return String(value || "")
    .replace(/\r/g, "")
    .trim()
    .slice(0, maxLength);
}

function extractEmail(value) {
  const match = safeText(value, 300).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : "";
}

function escapeHtml(value) {
  return safeText(value, 4000)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
