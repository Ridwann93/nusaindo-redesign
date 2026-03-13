import { NextResponse } from 'next/server';
import { ImapFlow } from 'imapflow';
import { createClient } from '@supabase/supabase-js';
import { simpleParser } from 'mailparser';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get('contact_id');

    if (!contactId) {
        return NextResponse.json({ error: 'contact_id wajib diisi' }, { status: 400 });
    }

    const { data: contact } = await supabase
        .from('contacts')
        .select('id, nama, email')
        .eq('id', contactId)
        .single();

    if (!contact || !contact.email) {
        return NextResponse.json({ error: 'Contact tidak ditemukan' }, { status: 404 });
    }

    const contactEmail = contact.email.toLowerCase();

    const client = new ImapFlow({
        host: 'imap.gmail.com',
        port: 993,
        secure: true,
        auth: {
            user: process.env.EMAIL_USER!,
            pass: process.env.EMAIL_PASS!,
        },
        logger: false,
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
    });

    try {
        await client.connect();
        await client.mailboxOpen('INBOX');

        const since = new Date();
        since.setDate(since.getDate() - 1);

        const messages = await client.search({ since, from: contactEmail });

        if (!Array.isArray(messages) || messages.length === 0) {
            await client.logout();
            return NextResponse.json({ success: true, processed: 0 });
        }

        const { data: existingMessages } = await supabase
            .from('inbox_messages')
            .select('message_id')
            .eq('contact_id', contactId)
            .eq('sender_role', 'USER');

        const existingIds = new Set((existingMessages || []).map(m => m.message_id).filter(Boolean));

        let processedCount = 0;

        for await (const msg of client.fetch(messages, {
            envelope: true,
            source: true,
        })) {
            const messageId = msg.envelope?.messageId || '';

            if (messageId && existingIds.has(messageId)) continue;

            const parsed = await simpleParser(msg.source!);

            let bodyText = parsed.text?.trim() || '';
            if (!bodyText && parsed.html) {
                bodyText = parsed.html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            }

            bodyText = bodyText
                .split('\n')
                .filter((line: string) => {
                    const t = line.trim();
                    if (t.startsWith('>')) return false;
                    if (/^(Pada|On) .+(menulis:|wrote:)$/.test(t)) return false;
                    if (/^(Pada|On) .+<.+>/.test(t)) return false;
                    if (t === 'menulis:' || t === 'wrote:') return false;
                    if (t.startsWith('________________________________')) return false;
                    if (t.startsWith('-----Original Message-----')) return false;
                    return true;
                })
                .join('\n')
                .trim();

            if (!bodyText) continue;

            const { error: insertError } = await supabase.from('inbox_messages').insert({
                contact_id: contact.id,
                message: bodyText,
                sender_role: 'USER',
                message_id: messageId || null,
            });

            if (!insertError) processedCount++;
        }

        await client.logout();
        return NextResponse.json({ success: true, processed: processedCount });

    } catch (error: any) {
        console.error('IMAP error:', error);
        try { await client.logout(); } catch (_) {}
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
