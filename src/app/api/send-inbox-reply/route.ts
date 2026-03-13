import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { to, nama, customMessage } = body;

        if (!to || !customMessage) {
            return NextResponse.json({ error: 'Parameter to dan customMessage wajib diisi.' }, { status: 400 });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: `"Nusa Indo Tech" <${process.env.EMAIL_USER}>`,
            to,
            subject: `Pesan dari Nusa Indo Tech untuk ${nama}`,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eee; border-radius: 12px;">
                    <h1 style="font-size: 20px; font-weight: 900; color: #1d1d1f; margin: 0 0 24px;">Nusa Indo Tech</h1>
                    <p style="color: #555; font-size: 15px;">Halo <b>${nama}</b>,</p>
                    <p style="color: #555; font-size: 15px;">Kami memiliki pesan untuk Anda:</p>
                    <div style="background: #f9f9fb; border-left: 4px solid #1d1d1f; border-radius: 8px; padding: 16px 20px; margin: 20px 0;">
                        <p style="color: #1d1d1f; font-size: 15px; line-height: 1.6; margin: 0;">${customMessage}</p>
                    </div>
                    <p style="color: #aaa; font-size: 12px; margin-top: 32px;">Email ini dikirim oleh tim Nusa Indo Tech. Jangan balas email ini secara langsung.</p>
                </div>
            `,
        });

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error('Send email error:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
