/**
 * rxkplorers lead pipeline — Google Apps Script (V8), ready to deploy.
 *
 * SETUP (Phase 2):
 *   1. Create a Google Sheet; copy its ID into Script Properties as SHEET_ID.
 *   2. script.google.com -> new project -> paste this file.
 *   3. Project Settings -> Script Properties:
 *        TELEGRAM_BOT_TOKEN = (BotFather token)
 *        TELEGRAM_CHAT_ID   = (chat/channel id)
 *        SHEET_ID           = (spreadsheet id)
 *      Tokens and IDs live ONLY here, never in the static site.
 *   4. Deploy -> New deployment -> Web app -> Execute as: Me ->
 *      Who has access: Anyone. Copy the /exec URL into js/config.js LEAD_ENDPOINT.
 *
 * The client POSTs JSON as text/plain;charset=utf-8 to avoid a CORS preflight.
 * This script never trusts client formatting: it re-validates every field,
 * rejects honeypot payloads, appends one Sheet row, and sends Telegram output
 * in plain text (no parse_mode), so user input cannot inject HTML or Markdown.
 */

var MOBILE_PATTERN = /^[6-9]\d{9}$/;
var REQUIRED_TAB = 'Leads';
var MAX_TEXT = 120;

function jsonResult(success, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: success, message: message || '' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Strip control characters and cap length before any use. */
function cleanText(value, maxLength) {
  if (value === null || value === undefined) return '';
  var text = String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();
  return text.substring(0, maxLength || MAX_TEXT);
}

/** Digits-only 10-char lead: strip +91/0 prefixes, then re-validate server-side. */
function normalizeMobile(value) {
  var digits = cleanText(value, 20).replace(/\D/g, '');
  if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.substring(2);
  else if (digits.length === 11 && digits.charAt(0) === '0') digits = digits.substring(1);
  return MOBILE_PATTERN.test(digits) ? digits : '';
}

function appendLeadRow(sheet, lead) {
  var tab = sheet.getSheetByName(REQUIRED_TAB);
  if (!tab) {
    tab = sheet.insertSheet(REQUIRED_TAB);
    tab.appendRow([
      'Timestamp', 'Name', 'Calling Number', 'WhatsApp Number', 'State/City',
      'NEET Status', 'Preferred College', 'UTM Source', 'Budget Summary',
      'Eligibility Summary', 'User Agent'
    ]);
  }
  tab.appendRow([
    new Date(),
    lead.name,
    lead.callingNumber,
    lead.whatsappNumber,
    lead.stateCity,
    lead.neetStatus,
    lead.preferredCollege,
    lead.utmSource,
    lead.budgetSummary,
    lead.eligibilitySummary,
    lead.userAgent
  ]);
}

/** Plain text only: no parse_mode, so Telegram renders input literally. */
function sendTelegram(token, chatId, text) {
  if (!token || !chatId) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + encodeURIComponent(token) + '/sendMessage', {
    method: 'post',
    payload: { chat_id: chatId, text: text },
    muteHttpExceptions: true
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('TELEGRAM_BOT_TOKEN');
    var chatId = props.getProperty('TELEGRAM_CHAT_ID');
    var sheetId = props.getProperty('SHEET_ID');
    if (!token || !chatId || !sheetId) {
      return jsonResult(false, 'Missing script properties');
    }

    var data;
    try {
      data = JSON.parse(e && e.postData ? e.postData.contents : '{}');
    } catch (parseError) {
      return jsonResult(false, 'Invalid JSON payload');
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return jsonResult(false, 'Invalid payload shape');
    }

    // Honeypot filled -> bot. Reject without notifying anyone.
    if (cleanText(data.honeypot, 10) !== '') {
      return jsonResult(false, 'Rejected');
    }

    var lead = {
      name: cleanText(data.name, 80),
      callingNumber: normalizeMobile(data.callingNumber),
      whatsappNumber: normalizeMobile(data.whatsappNumber),
      stateCity: cleanText(data.stateCity, 80),
      neetStatus: cleanText(data.neetStatus, 20),
      preferredCollege: cleanText(data.preferredCollege, 120),
      utmSource: cleanText(data.utmSource, 40),
      budgetSummary: cleanText(data.budgetSummary, 500),
      eligibilitySummary: cleanText(data.eligibilitySummary, 500),
      userAgent: cleanText(data.userAgent, 200)
    };

    if (lead.name.length < 2) return jsonResult(false, 'Name required');
    if (!lead.callingNumber) return jsonResult(false, 'Valid 10-digit calling number required');
    if (!lead.whatsappNumber) return jsonResult(false, 'Valid 10-digit WhatsApp number required');
    if (lead.stateCity.length < 2) return jsonResult(false, 'State/City required');

    appendLeadRow(SpreadsheetApp.openById(sheetId), lead);

    var message = [
      'New MBBS lead',
      'Name: ' + lead.name,
      'Calling: ' + lead.callingNumber,
      'WhatsApp: ' + lead.whatsappNumber,
      'State/City: ' + lead.stateCity,
      'NEET: ' + (lead.neetStatus || 'not provided'),
      'College: ' + (lead.preferredCollege || 'undecided'),
      'UTM: ' + (lead.utmSource || 'direct'),
      'Budget: ' + (lead.budgetSummary || 'not calculated'),
      'Eligibility: ' + (lead.eligibilitySummary || 'not checked')
    ].join('\n');
    sendTelegram(token, chatId, message);

    return jsonResult(true, 'Lead stored');
  } catch (error) {
    return jsonResult(false, 'Server error');
  } finally {
    try { lock.releaseLock(); } catch (lockError) { /* lock already released */ }
  }
}
