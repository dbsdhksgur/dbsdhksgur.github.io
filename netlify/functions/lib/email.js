// ============================================================
// 이메일 발송 어댑터 (예약 확인 메일)
// ------------------------------------------------------------
// RESEND_API_KEY 가 있으면 Resend API로 실제 발송,
// 없으면 모의(mock) 처리하여 "보낸 것처럼" 결과만 돌려준다.
// 나중에 다른 사업자로 바꾸려면 sendEmail() 내부만 교체하면 된다.
//
//   입력:  { to, subject, html, text }
//   반환:  { status: "sent" | "mock_sent" | "failed",
//           provider, sentAt, providerMessageId? }
// ============================================================

const RESEND_API_KEY = process.env.RESEND_API_KEY;
// 발신 주소. Resend 기본 테스트 발신(onboarding@resend.dev)을 기본값으로 둔다.
// 자체 도메인을 인증하면 EMAIL_FROM 환경변수로 교체.
const EMAIL_FROM = process.env.EMAIL_FROM || "CANVAS & GLASS <onboarding@resend.dev>";

/**
 * 예약 내용으로 확인 메일의 제목/본문(HTML·텍스트)을 구성한다.
 */
export function buildReservationEmail({ name, phone, email, session, partySize }) {
  const subject = `[CANVAS & GLASS] ${name}님 시음회 예약이 접수되었습니다`;

  const text =
    `${name}님, CANVAS & GLASS 시음회 예약이 접수되었습니다.\n\n` +
    `· 성함: ${name}\n` +
    `· 연락처: ${phone}\n` +
    `· 이메일: ${email}\n` +
    `· 세션: ${session}\n` +
    `· 인원: ${partySize}명\n\n` +
    `예약 관련 문의는 본 메일로 회신해 주세요. 감사합니다.`;

  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const html = `
    <div style="font-family:Arial,'Malgun Gothic',sans-serif;background:#0f1115;color:#e5e7eb;padding:24px;">
      <div style="max-width:520px;margin:0 auto;background:#161920;border:1px solid #2d3748;border-radius:16px;overflow:hidden;">
        <div style="background:#0f1115;padding:20px 24px;border-bottom:1px solid #2d3748;">
          <span style="color:#d4af37;font-size:18px;font-weight:bold;letter-spacing:1px;">CANVAS &amp; GLASS</span>
          <div style="color:#9ca3af;font-size:12px;margin-top:2px;">미술과 술의 공감각적 큐레이션</div>
        </div>
        <div style="padding:24px;">
          <h2 style="color:#fff;font-size:18px;margin:0 0 8px;">${esc(name)}님, 예약이 접수되었습니다 🍷</h2>
          <p style="color:#9ca3af;font-size:14px;margin:0 0 20px;">아래 내용으로 시음회 예약이 접수되었습니다.</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#9ca3af;width:80px;">성함</td><td style="padding:8px 0;color:#fff;">${esc(name)}</td></tr>
            <tr><td style="padding:8px 0;color:#9ca3af;">연락처</td><td style="padding:8px 0;color:#fff;">${esc(phone)}</td></tr>
            <tr><td style="padding:8px 0;color:#9ca3af;">이메일</td><td style="padding:8px 0;color:#fff;">${esc(email)}</td></tr>
            <tr><td style="padding:8px 0;color:#9ca3af;">세션</td><td style="padding:8px 0;color:#fff;">${esc(session)}</td></tr>
            <tr><td style="padding:8px 0;color:#9ca3af;">인원</td><td style="padding:8px 0;color:#fff;">${esc(partySize)}명</td></tr>
          </table>
          <p style="color:#6b7280;font-size:12px;margin:20px 0 0;border-top:1px solid #2d3748;padding-top:16px;">
            예약 관련 문의는 본 메일로 회신해 주세요. 지나친 음주는 건강에 해롭습니다.
          </p>
        </div>
      </div>
    </div>`;

  return { subject, text, html };
}

/**
 * 이메일 발송. RESEND_API_KEY 가 없으면 mock 처리.
 */
export async function sendEmail({ to, subject, html, text }) {
  const sentAt = new Date().toISOString();

  // 키가 없으면 실제 발송하지 않고 모의 처리
  if (!RESEND_API_KEY) {
    console.log(`[MOCK EMAIL] to=${to} :: ${subject}`);
    return { status: "mock_sent", provider: "mock", sentAt };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: EMAIL_FROM, to, subject, html, text }),
    });

    if (!res.ok) {
      console.error(`[EMAIL] Resend 발송 실패: ${res.status}`);
      return { status: "failed", provider: "resend", sentAt };
    }

    const data = await res.json().catch(() => ({}));
    return {
      status: "sent",
      provider: "resend",
      sentAt,
      providerMessageId: data.id,
    };
  } catch (err) {
    console.error("[EMAIL] 발송 중 예외:", err);
    return { status: "failed", provider: "resend", sentAt };
  }
}
