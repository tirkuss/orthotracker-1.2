import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Patient } from './types';

function escapeHtml(s: string): string {
  return (s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br/>');
}

function photosHtml(photos: string[]): string {
  if (!photos?.length) return '<p style="color:#8A8A85;">No photos</p>';
  return (
    '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
    photos
      .map(
        (p) =>
          `<img src="${p}" style="width:160px;height:160px;object-fit:cover;border-radius:12px;border:1px solid #E2E2DE;" />`
      )
      .join('') +
    '</div>'
  );
}

export function buildPatientHtml(p: Patient): string {
  const rows = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px;color:#5C5C58;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;width:40%;vertical-align:top;">${escapeHtml(
        label
      )}</td>
      <td style="padding:8px 12px;color:#1C1C1A;font-size:14px;">${escapeHtml(value || '-')}</td>
    </tr>`;

  const reviewsHtml = p.reviews?.length
    ? p.reviews
        .map(
          (r, i) => `
        <div style="margin-top:20px;padding:16px;border:1px solid #E2E2DE;border-radius:14px;">
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.18em;color:#6F8E7C;font-weight:700;">Visit ${
            i + 1
          } · ${escapeHtml(r.date)}</div>
          <div style="margin-top:8px;font-size:14px;color:#1C1C1A;"><b>Work done:</b> ${escapeHtml(
            r.workDone || '-'
          )}</div>
          <div style="margin-top:4px;font-size:14px;color:#1C1C1A;"><b>Notes:</b> ${escapeHtml(
            r.notes || '-'
          )}</div>
          <div style="margin-top:10px;">${photosHtml(r.photos)}</div>
        </div>`
        )
        .join('')
    : '<p style="color:#8A8A85;">No review appointments recorded yet.</p>';

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(p.name)} - Patient Profile</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif; background:#FBFBF9; color:#1C1C1A; padding:28px; }
  h1 { font-size:28px; letter-spacing:-0.02em; margin:0 0 4px 0; }
  h2 { font-size:14px; text-transform:uppercase; letter-spacing:0.22em; color:#6F8E7C; margin:28px 0 12px 0; }
  table { width:100%; border-collapse:collapse; background:#ffffff; border:1px solid #E2E2DE; border-radius:14px; overflow:hidden; }
  tr:nth-child(even) td { background:#F8F8F5; }
</style>
</head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #E2E2DE;padding-bottom:16px;">
    <div>
      <div style="font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#8A8A85;">Orthodontic Patient Profile</div>
      <h1>${escapeHtml(p.name || 'Unnamed Patient')}</h1>
      <div style="color:#5C5C58;">Generated ${new Date().toLocaleString()}</div>
    </div>
    <div style="text-align:right;color:#5C5C58;font-size:12px;">Dr. Sukrit · Built with Emergent</div>
  </div>

  <h2>Personal & Clinical</h2>
  <table>
    ${rows('Phone', p.phone)}
    ${rows('Address', p.address)}
    ${rows('Clinic', p.clinic)}
    ${rows('Start Date', p.startDate)}
    ${rows('Chief Complaint', p.complaint)}
    ${rows('Treatment Plan', p.treatmentPlan)}
    ${rows('Notes', p.notes)}
  </table>

  <h2>Initial Photos</h2>
  ${photosHtml(p.photos)}

  <h2>Review Appointment History</h2>
  ${reviewsHtml}
</body>
</html>`;
}

export async function exportPatientPdf(patient: Patient): Promise<void> {
  const html = buildPatientHtml(patient);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `${patient.name} - Profile.pdf` });
  }
}
