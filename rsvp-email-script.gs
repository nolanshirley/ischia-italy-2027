/**
 * =========================================================================
 *  🍋 Ischia Escape 2027 — Custom HTML RSVP Email Sender (Google Apps Script)
 *  Sends a custom-designed coastal Mediterranean HTML email to hfitzger@cbu.edu
 *  whenever a guest submits the RSVP form on your Ischia Escape app.
 *
 *  SETUP (2 minutes):
 *  1. Go to https://script.google.com -> Click "New project"
 *  2. Delete any starter code, paste this entire file, and press Ctrl+S
 *  3. (Optional) Select "testSend" in the top bar and click Run to preview
 *     a sample email in hfitzger@cbu.edu right away (grant Mail permission once)
 *  4. Click Deploy -> New deployment -> Gear icon -> "Web app"
 *     - Execute as: Me
 *     - Who has access: Anyone
 *     - Click Deploy -> Copy the Web App URL (ends in /exec)
 *  5. Paste that URL into RSVP_ENDPOINT in index.html (or send it to me!)
 * =========================================================================
 */

const TO_EMAIL = 'hfitzger@cbu.edu';

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    if (!data.name || !data.email) {
      return jsonOut({ ok: false, error: 'Missing required name or email.' });
    }

    sendPrettyRsvpEmail(data);
    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

// Health check if someone visits the /exec URL directly in a browser
function doGet() {
  return jsonOut({ ok: true, service: 'Ischia 2027 RSVP Mailer' });
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function listHtml(items, emptyText) {
  if (!items || !items.length) {
    return '<span style="color:#64748b;font-style:italic;">' + esc(emptyText || 'None selected') + '</span>';
  }
  return items.map(function(item) {
    return '<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 11px;border-radius:999px;background:#ecfeff;border:1px solid #99f6e4;color:#0e7490;font-size:12px;font-weight:700;">' + esc(item) + '</span>';
  }).join('');
}

function sendPrettyRsvpEmail(d) {
  const isYes = d.attending === 'yes';
  const statusLabel = isYes ? 'JOYFULLY ACCEPTS' : 'REGRETFULLY DECLINES';
  const statusBg = isYes ? '#0e7490' : '#b45309';
  const statusEmoji = isYes ? '🥂' : '💌';

  const dayTrips = Array.isArray(d.dayTrips) ? d.dayTrips : [];
  const islandFun = Array.isArray(d.islandFun) ? d.islandFun : [];
  const foodVibes = Array.isArray(d.foodVibes) ? d.foodVibes : [];

  const subject = '🍋 Ischia 2027 RSVP: ' + d.name + ' (' + (isYes ? 'YES' : 'NO') + ')';

  const plainBody = [
    'Hannah & Noland — Ischia 2027 RSVP',
    '==================================',
    'Status: ' + statusLabel,
    'Name: ' + d.name,
    'Email: ' + d.email,
    isYes ? ('Flights: ' + (d.flightPlan || 'Not specified')) : null,
    isYes ? ('Day Trips: ' + (dayTrips.join(', ') || 'None')) : null,
    isYes ? ('Island Fun: ' + (islandFun.join(', ') || 'None')) : null,
    isYes ? ('Food & Villa Vibes: ' + (foodVibes.join(', ') || 'None')) : null,
    (isYes && d.tripIdeas) ? ('Trip Ideas: ' + d.tripIdeas) : null,
    d.dietary ? ('Dietary Notes: ' + d.dietary) : null,
    d.note ? ('Note / Song Request: ' + d.note) : null
  ].filter(Boolean).join('\n');

  const attendingSections = isYes ? (
    '<tr><td style="padding:18px 28px 0 28px;">' +
      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#0e7490;margin-bottom:6px;">✈️ Travel &amp; Flights</div>' +
        '<div style="font-size:14px;color:#0f172a;font-weight:600;">' + esc(d.flightPlan || 'Not specified') + '</div>' +
      '</div>' +
    '</td></tr>' +

    '<tr><td style="padding:16px 28px 0 28px;">' +
      '<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:16px;">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#0e7490;margin-bottom:12px;">🎯 Trip Interests</div>' +

        '<div style="margin-bottom:10px;">' +
          '<div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:5px;">🗺️ Day Trips &amp; Excursions</div>' +
          '<div>' + listHtml(dayTrips) + '</div>' +
        '</div>' +

        '<div style="margin-bottom:10px;">' +
          '<div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:5px;">🌊 Island Relaxation &amp; Fun</div>' +
          '<div>' + listHtml(islandFun) + '</div>' +
        '</div>' +

        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:5px;">🍝 Food, Drink &amp; Villa Vibes</div>' +
          '<div>' + listHtml(foodVibes) + '</div>' +
        '</div>' +
      '</div>' +
    '</td></tr>' +

    (d.tripIdeas ? (
      '<tr><td style="padding:16px 28px 0 28px;">' +
        '<div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:14px 16px;">' +
          '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#92400e;margin-bottom:6px;">💡 Trip Ideas &amp; Bucket-List Suggestions</div>' +
          '<div style="font-size:14px;color:#451a03;line-height:1.55;">' + esc(d.tripIdeas).replace(/\n/g, '<br/>') + '</div>' +
        '</div>' +
      '</td></tr>'
    ) : '') +

    (d.dietary ? (
      '<tr><td style="padding:16px 28px 0 28px;">' +
        '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;">' +
          '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#0e7490;margin-bottom:6px;">🍽️ Dietary Restrictions / Allergies</div>' +
          '<div style="font-size:14px;color:#0f172a;">' + esc(d.dietary) + '</div>' +
        '</div>' +
      '</td></tr>'
    ) : '')
  ) : '';

  const noteSection = d.note ? (
    '<tr><td style="padding:16px 28px 0 28px;">' +
      '<div style="background:#f0fdfa;border-left:4px solid #0e7490;border-radius:10px;padding:14px 16px;">' +
        '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#0e7490;margin-bottom:6px;">🎶 Song Request / Note for Hannah &amp; Noland</div>' +
        '<div style="font-size:14px;color:#0f172a;font-style:italic;line-height:1.55;">&ldquo;' + esc(d.note).replace(/\n/g, '<br/>') + '&rdquo;</div>' +
      '</div>' +
    '</td></tr>'
  ) : '';

  const htmlBody =
    '<!DOCTYPE html><html><body style="margin:0;padding:0;background-color:#f0fdfa;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0fdfa;padding:28px 12px;">' +
        '<tr><td align="center">' +
          '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;border:1.5px solid #99f6e4;box-shadow:0 10px 28px rgba(14,116,144,0.12);">' +

            // Mediterranean Header Banner
            '<tr><td align="center" style="background:linear-gradient(135deg,#083344 0%,#0e7490 65%,#155e75 100%);padding:30px 24px 24px 24px;color:#ffffff;">' +
              '<div style="font-size:20px;letter-spacing:8px;margin-bottom:8px;">🍋 ⛵ 🥂</div>' +
              '<div style="font-size:11px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#fde68a;margin-bottom:6px;">Ischia Escape · Sept 22–27, 2027</div>' +
              '<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:30px;font-weight:700;line-height:1.15;color:#ffffff;">Hannah &amp; Noland</div>' +
              '<div style="margin-top:14px;display:inline-block;padding:6px 16px;border-radius:999px;background:' + statusBg + ';border:1px solid rgba(255,255,255,0.35);font-size:12px;font-weight:800;letter-spacing:1px;color:#ffffff;">' +
                statusEmoji + ' &nbsp;' + statusLabel +
              '</div>' +
            '</td></tr>' +

            // Guest Info Row
            '<tr><td style="padding:22px 28px 0 28px;">' +
              '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #e2e8f0;padding-bottom:16px;">' +
                '<tr>' +
                  '<td style="vertical-align:top;">' +
                    '<div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#64748b;">Guest</div>' +
                    '<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:22px;font-weight:700;color:#0f172a;margin-top:2px;">' + esc(d.name) + '</div>' +
                    '<div style="font-size:13px;margin-top:4px;"><a href="mailto:' + esc(d.email) + '" style="color:#0e7490;text-decoration:none;font-weight:600;">' + esc(d.email) + '</a></div>' +
                  '</td>' +
                  '<td align="right" style="vertical-align:top;font-size:12px;color:#64748b;">' +
                    '<div>Pineta di Fiaiano</div>' +
                    '<div>Isola d&#39;Ischia, Italy</div>' +
                  '</td>' +
                '</tr>' +
              '</table>' +
            '</td></tr>' +

            attendingSections +
            noteSection +

            // Footer
            '<tr><td align="center" style="padding:24px 28px 26px 28px;">' +
              '<div style="font-size:12px;color:#64748b;line-height:1.5;">' +
                'Hit <b>Reply</b> to respond directly to ' + esc(d.name) + ' (' + esc(d.email) + ').<br/>' +
                '<a href="https://nolanshirley.github.io/ischia-italy-2027/#rsvp" style="color:#0e7490;text-decoration:none;font-weight:700;">Open Ischia Escape App →</a>' +
              '</div>' +
            '</td></tr>' +

          '</table>' +
        '</td></tr>' +
      '</table>' +
    '</body></html>';

  MailApp.sendEmail({
    to: TO_EMAIL,
    replyTo: d.email,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'Hannah & Noland · Ischia 2027'
  });
}

/**
 * Click Run -> testSend inside Google Apps Script to preview the styled email in hfitzger@cbu.edu!
 */
function testSend() {
  sendPrettyRsvpEmail({
    attending: 'yes',
    name: 'Test Guest',
    email: 'hfitzger@cbu.edu',
    flightPlan: '✈️ Flying from Indianapolis (IND) with the 25-person group block',
    dayTrips: ['Beginner Sailing Lesson', 'Pompeii Ancient Ruins', 'Rome Highlights Day Trip'],
    islandFun: ['Poseidon Thermal Gardens', 'Beach & Lido Lounging'],
    foodVibes: ['Private Villa Chef Dinner Night', 'Sunset Aperitivo & Limoncello'],
    tripIdeas: 'Would love to find a great cliffside seafood dinner in Sant\'Angelo!',
    dietary: 'None',
    note: 'So excited for you two! Play Volare at the reception!'
  });
}
