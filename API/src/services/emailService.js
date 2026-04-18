import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail(email, code) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || `QueueCards <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Código de verificação — QueueCards",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#F4F5F7;border-radius:12px;">
        <h2 style="color:#172B4D;margin-bottom:8px;">Verifique seu e-mail</h2>
        <p style="color:#5E6C84;margin-bottom:24px;">
          Use o código abaixo para confirmar seu cadastro no <strong>QueueCards</strong>.
          Ele expira em <strong>15 minutos</strong>.
        </p>
        <div style="background:#FFFFFF;border-radius:8px;padding:24px;text-align:center;border:1px solid #DFE1E6;">
          <span style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#0052CC;">${code}</span>
        </div>
        <p style="color:#5E6C84;font-size:12px;margin-top:24px;">
          Se você não criou uma conta no QueueCards, ignore este e-mail.
        </p>
      </div>
    `,
  });
}
