// Bound to the spreadsheet. Run setup() once, then deploy as a web app (see README).
var GIFTS = 'Gifts';
var RESPONSES = 'Responses';
var GIFT_COLUMNS = ['Egypt', 'UAE', 'Other'];
var RESPONSE_COLUMNS = ['Date', 'Name', 'Email', 'Country', 'Gift'];

function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  addTab(book, GIFTS, GIFT_COLUMNS);
  addTab(book, RESPONSES, RESPONSE_COLUMNS);
}

function addTab(book, name, headers) {
  if (book.getSheetByName(name)) return;
  var sheet = book.insertSheet(name);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function doPost(e) {
  return ContentService.createTextOutput(JSON.stringify(handle(e)))
    .setMimeType(ContentService.MimeType.JSON);
}

function handle(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return { ok: false, code: 'INVALID' };
  }
  var secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  if (!secret || !body || body.secret !== secret) return { ok: false, code: 'UNAUTHORIZED' };

  var name = clean(body.name);
  var email = clean(body.email).toLowerCase();
  var country = clean(body.country);
  var group = String(body.group || '');
  if (!name || !email || !country || GIFT_COLUMNS.indexOf(group) === -1) return { ok: false, code: 'INVALID' };

  // One request at a time, so the same email can never be given two gifts.
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
  } catch (err) {
    return { ok: false, code: 'BUSY' };
  }
  try {
    return giveGift(name, email, country, group);
  } catch (err) {
    console.error(err);
    return { ok: false, code: 'ERROR' };
  } finally {
    lock.releaseLock();
  }
}

function giveGift(name, email, country, group) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var responses = book.getSheetByName(RESPONSES);
  var last = responses.getLastRow();
  if (last > 1) {
    var rows = responses.getRange(2, 1, last - 1, RESPONSE_COLUMNS.length).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (clean(rows[i][2]).toLowerCase() === email) return { ok: true, gift: String(rows[i][4]), repeat: true };
    }
  }

  var gifts = giftsFor(book.getSheetByName(GIFTS), group);
  if (!gifts.length) return { ok: false, code: 'NO_GIFTS' };
  var gift = gifts[Math.floor(Math.random() * gifts.length)];

  var row = responses.getRange(last + 1, 1, 1, RESPONSE_COLUMNS.length);
  // Plain text format: whatever people type is stored as text, never run as a formula.
  row.setNumberFormats([['yyyy-mm-dd hh:mm:ss', '@', '@', '@', '@']]);
  row.setValues([[new Date(), name, email, country, gift]]);
  SpreadsheetApp.flush();
  return { ok: true, gift: gift, repeat: false };
}

function giftsFor(sheet, group) {
  var rows = sheet.getDataRange().getDisplayValues();
  var column = rows[0].map(function (h) { return clean(h).toLowerCase(); }).indexOf(group.toLowerCase());
  if (column === -1) return [];
  return rows.slice(1).map(function (r) { return clean(r[column]); }).filter(String);
}

function clean(value) {
  return String(value == null ? '' : value).trim();
}
