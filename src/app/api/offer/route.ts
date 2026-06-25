import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// Priima konfigūracijos PDF (base64) ir išsiunčia el. paštu į laivynas@laivynas.lt.
// SMTP nustatymai per aplinkos kintamuosius:
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
//   (nebūtina) MAIL_TO  — gavėjas, numatyta laivynas@laivynas.lt
//   (nebūtina) MAIL_FROM — siuntėjas, numatyta SMTP_USER
export async function POST(req: Request) {
  try {
    const { filename, pdf, subject, text, replyTo } = await req.json();

    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const to = process.env.MAIL_TO || "laivynas@laivynas.lt";

    if (!host || !user || !pass) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "El. pašto siuntimas dar nesukonfigūruotas. Nustatykite SMTP_HOST, SMTP_USER ir SMTP_PASS.",
        },
        { status: 503 },
      );
    }

    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const base64 = String(pdf || "").split("base64,").pop() || "";
    const attachments = base64
      ? [
          {
            filename: filename || "Laivynas-pasiulymas.pdf",
            content: Buffer.from(base64, "base64"),
            contentType: "application/pdf",
          },
        ]
      : [];

    await transport.sendMail({
      from: process.env.MAIL_FROM || user,
      to,
      replyTo: replyTo || undefined,
      subject: subject || "Konfigūracijos užklausa",
      text: text || "Konfigūracijos užklausa (žr. prisegtą PDF).",
      attachments,
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message },
      { status: 500 },
    );
  }
}
