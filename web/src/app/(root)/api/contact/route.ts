import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// recommended to store in .env
const adminEmails = process.env.ADMIN_EMAILS?.split(",") ?? [];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, phone, message } = body;

    if (!fullName || !email || !phone || !message) {
      return NextResponse.json({ error: "Vui lòng điền đầy đủ thông tin." }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `"${fullName}" <${email}>`,
      to: adminEmails.join(", "),
      subject: "Liên hệ mới từ website",
      html: `
        <p><strong>Họ và tên:</strong> ${fullName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Số điện thoại:</strong> ${phone}</p>
        <p><strong>Nội dung:</strong><br/>${message.replace(/\n/g, "<br/>")}</p>
      `
    });

    return NextResponse.json({ message: "Tin nhắn đã được gửi thành công." });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Không thể gửi tin nhắn." }, { status: 500 });
  }
}
