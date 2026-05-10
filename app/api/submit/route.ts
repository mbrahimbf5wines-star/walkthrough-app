import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Resend } from 'resend';
import type { Walkthrough, RoomInspection } from '@/lib/types';

const REPORT_EMAIL = 'mbrahim.bf5wines@gmail.com';

const STATUS_LABELS: Record<string, { emoji: string; label: string; color: string }> = {
  good: { emoji: '✅', label: 'Good', color: '#22c55e' },
  needs_attention: { emoji: '⚠️', label: 'Needs Attention', color: '#f59e0b' },
  urgent: { emoji: '🔴', label: 'Urgent', color: '#ef4444' },
  na: { emoji: '⬜', label: 'N/A', color: '#94a3b8' },
  pending: { emoji: '—', label: 'Not Set', color: '#64748b' },
};

function getRoomName(room: RoomInspection): string {
  if (room.id === 'other' && room.customLabel) return room.customLabel;
  return room.label;
}

function buildHtmlEmail(walkthrough: Walkthrough): string {
  const date = new Date(walkthrough.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const issueRooms = walkthrough.rooms.filter(
    (r) => r.status === 'urgent' || r.status === 'needs_attention'
  );
  const allRooms = walkthrough.rooms;

  const goodCount = allRooms.filter((r) => r.status === 'good').length;
  const attentionCount = allRooms.filter((r) => r.status === 'needs_attention').length;
  const urgentCount = allRooms.filter((r) => r.status === 'urgent').length;

  function roomRow(room: RoomInspection) {
    const s = STATUS_LABELS[room.status] ?? STATUS_LABELS.pending;
    const photoNote = room.photos.length > 0 ? `<br><small style="color:#94a3b8">📷 ${room.photos.length} photo${room.photos.length !== 1 ? 's' : ''}</small>` : '';
    const notesHtml = room.notes
      ? `<br><span style="color:#cbd5e1;font-size:13px">${room.notes}</span>`
      : '';

    const photoLinks = room.photos.length > 0
      ? `<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${room.photos
          .map(
            (p) =>
              `<a href="${p.url}" target="_blank" style="display:inline-block;width:80px;height:80px;overflow:hidden;border-radius:8px;border:1px solid #334155"><img src="${p.url}" alt="photo" style="width:100%;height:100%;object-fit:cover"></a>`
          )
          .join('')}</div>`
      : '';

    return `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #1e293b;color:#f8fafc;font-size:14px">
          <strong>${getRoomName(room)}</strong>${notesHtml}${photoNote}${photoLinks}
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #1e293b;white-space:nowrap;color:${s.color};font-size:14px;text-align:right">
          ${s.emoji} ${s.label}
        </td>
      </tr>
    `;
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Walkthrough Report</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:640px;margin:0 auto;padding:32px 16px">

    <!-- Header -->
    <div style="background:#1e293b;border-radius:16px;padding:24px;margin-bottom:24px;border:1px solid #334155">
      <h1 style="margin:0 0 4px;color:#f8fafc;font-size:22px;font-weight:700">Walkthrough Report</h1>
      <p style="margin:0;color:#94a3b8;font-size:14px">Property Inspection</p>
    </div>

    <!-- Property info -->
    <div style="background:#1e293b;border-radius:16px;padding:24px;margin-bottom:24px;border:1px solid #334155">
      <table style="width:100%;border-collapse:collapse">
        <tr>
          <td style="padding:6px 0;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;width:40%">Property</td>
          <td style="padding:6px 0;color:#f8fafc;font-size:15px;font-weight:600">${walkthrough.address}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Inspector</td>
          <td style="padding:6px 0;color:#f8fafc;font-size:14px">${walkthrough.inspectorName}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Date</td>
          <td style="padding:6px 0;color:#f8fafc;font-size:14px">${date}</td>
        </tr>
      </table>
    </div>

    <!-- Summary stats -->
    <div style="display:flex;gap:12px;margin-bottom:24px">
      <div style="flex:1;background:#14532d;border:1px solid #166534;border-radius:12px;padding:16px;text-align:center">
        <div style="color:#22c55e;font-size:24px;font-weight:700">${goodCount}</div>
        <div style="color:#86efac;font-size:12px;margin-top:2px">Good</div>
      </div>
      <div style="flex:1;background:#451a03;border:1px solid #78350f;border-radius:12px;padding:16px;text-align:center">
        <div style="color:#f59e0b;font-size:24px;font-weight:700">${attentionCount}</div>
        <div style="color:#fcd34d;font-size:12px;margin-top:2px">Need Attention</div>
      </div>
      <div style="flex:1;background:#450a0a;border:1px solid #7f1d1d;border-radius:12px;padding:16px;text-align:center">
        <div style="color:#ef4444;font-size:24px;font-weight:700">${urgentCount}</div>
        <div style="color:#fca5a5;font-size:12px;margin-top:2px">Urgent</div>
      </div>
    </div>

    ${issueRooms.length > 0 ? `
    <!-- Issues highlighted -->
    <div style="background:#1e293b;border-radius:16px;overflow:hidden;margin-bottom:24px;border:1px solid #7f1d1d">
      <div style="background:#450a0a;padding:12px 16px;border-bottom:1px solid #7f1d1d">
        <h2 style="margin:0;color:#fca5a5;font-size:14px;font-weight:600">⚠️ Rooms Requiring Attention</h2>
      </div>
      <table style="width:100%;border-collapse:collapse">
        ${issueRooms.map(roomRow).join('')}
      </table>
    </div>
    ` : ''}

    <!-- All rooms -->
    <div style="background:#1e293b;border-radius:16px;overflow:hidden;border:1px solid #334155">
      <div style="background:#0f172a;padding:12px 16px;border-bottom:1px solid #334155">
        <h2 style="margin:0;color:#94a3b8;font-size:14px;font-weight:600">All Rooms</h2>
      </div>
      <table style="width:100%;border-collapse:collapse">
        ${allRooms.map(roomRow).join('')}
      </table>
    </div>

    <p style="text-align:center;color:#475569;font-size:12px;margin-top:32px">
      Sent by Walkthrough — Property Inspection App
    </p>
  </div>
</body>
</html>
  `;
}

export async function POST(request: NextRequest) {
  let walkthrough: Walkthrough;
  try {
    walkthrough = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'Email service not configured' }, { status: 503 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const dateStr = new Date(walkthrough.date + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const subject = `Walkthrough Report — ${walkthrough.address} — ${dateStr}`;
  const html = buildHtmlEmail(walkthrough);

  const { error } = await resend.emails.send({
    from: 'Walkthrough <onboarding@resend.dev>',
    to: [REPORT_EMAIL],
    subject,
    html,
  });

  if (error) {
    console.error('Resend error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
