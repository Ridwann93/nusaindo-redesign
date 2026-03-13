import { NextResponse } from 'next/server';
import { supabase } from '@/app/lib/supabase';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, email, whatsapp, pesan } = body;

    // 1. SIMPAN KE SUPABASE
    const { data, error: dbError } = await supabase
      .from('contacts')
      .insert([{ nama, email, whatsapp, pesan, status: 'NEW' }]);

    if (dbError) throw dbError;

    // 2. SETTING PENGIRIM EMAIL
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 3. KIRIM EMAIL BALASAN OTOMATIS
    await transporter.sendMail({
      from: '"Nusa Indo Tech" <phiaridwan93@gmail.com>',
      to: email, 
      subject: 'Konfirmasi Pesan - Nusa Indo Tech',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
          <h2 style="color: #1d1d1f;">Halo ${nama},</h2>
          <p>Terima kasih telah menghubungi <strong>Nusa Indo Tech</strong>.</p>
          <p>Pesan Anda: <em>"${pesan}"</em> telah kami terima dan saat ini sedang dalam antrean sistem CRM kami dengan status <strong>NEW</strong>.</p>
          <p>Tim kami akan segera menghubungi Anda kembali melalui email ini atau WhatsApp.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #888;">Ini adalah pesan otomatis dari Sistem CRM Nusa Indo Tech.</p>
        </div>
      `,
    });

    // 4. KIRIM PESAN LANGSUNG KE PERUSAHAAN
    await transporter.sendMail({
      from: `"${nama} (Via Website)" <${process.env.EMAIL_USER}>`, // Nama pengirim disamarkan jadi nama klien
      replyTo: email, // PENTING: Jika admin klik "Reply", akan membalas ke email klien
      to: process.env.EMAIL_USER, 
      subject: `Pesan Baru: ${nama} - Nusa Indo Tech`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px;">
          <h3 style="color: #333; margin-top: 0; border-bottom: 2px solid #eee; padding-bottom: 10px;">Detail Pengirim:</h3>
          <p style="margin: 5px 0;"><strong>Nama:</strong> ${nama}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p style="margin: 5px 0;"><strong>WhatsApp:</strong> <a href="https://wa.me/${whatsapp.replace(/\D/g, '').replace(/^0/, '62')}">${whatsapp}</a></p>
          
          <h3 style="color: #333; margin-top: 30px; border-bottom: 2px solid #eee; padding-bottom: 10px;">Isi Pesan:</h3>
          <div style="background-color: #f9fafb; padding: 20px; border-left: 5px solid #eab308; border-radius: 8px; font-size: 16px; line-height: 1.6; color: #1d1d1f; white-space: pre-wrap;">${pesan}</div>
          
          <div style="margin-top: 30px; text-align: center;">
            <p style="font-size: 12px; color: #888;">
              💡 <em>Tip: Anda bisa langsung klik tombol <strong>Reply/Balas</strong> di email ini untuk membalas pesan ke ${nama}.</em>
            </p>
            <a href="http://localhost:3000/admin-nusa" style="background-color: #1d1d1f; color: white; padding: 10px 20px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 12px; mt-4">Buka CRM Board</a>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("CRM Error:", error);
    return NextResponse.json({ error: 'Gagal memproses permintaan' }, { status: 500 });
  }
}