import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { to, ticketId, newStatus, ticketSubject, nama } = body;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Nusa Indo Tech Support" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: `Update Status Tiket #${ticketId} - ${ticketSubject}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2>Halo ${nama},</h2>
          <p>Tiket Anda <b>#${ticketId}</b> telah diperbarui.</p>
          <p>Status saat ini: <b>${newStatus}</b></p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}