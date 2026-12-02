/**
 * 記帳本 — Google Apps Script 後端
 *
 * 安裝方式：在你的 Google Sheet 中「擴充功能 → Apps Script」，
 * 把這整份程式碼貼上，然後「部署 → 新增部署作業 → 網頁應用程式」。
 * 詳細步驟請看 README.md。
 *
 * (建議) 在「專案設定 → 指令碼屬性」新增屬性 TOKEN，值設成你自己的密碼，
 * 網頁設定裡填一樣的密碼，別人就算拿到網址也不能讀寫你的帳。
 */

const SHEET_NAME = '記帳';
const HEADERS = ['ID', '日期', '類別', '金額', '備註', '建立時間'];

function doGet() {
  // 不透過 GET 提供資料，避免密碼出現在網址上
  return respond_(function () { return '記帳本 API 運作中'; });
}

function doPost(e) {
  return respond_(function () {
    const body = JSON.parse(e.postData.contents);
    checkToken_(body.token);
    if (body.action === 'ping') return 'pong';
    if (body.action === 'list') return listEntries_();
    if (body.action === 'add') return addEntry_(body.entry);
    if (body.action === 'delete') return deleteEntry_(body.id);
    throw new Error('未知的 action：' + body.action);
  });
}

function respond_(fn) {
  let out;
  try {
    out = { ok: true, data: fn() };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function checkToken_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (expected && token !== expected) throw new Error('密碼錯誤，請到網頁的設定檢查');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange('B:B').setNumberFormat('yyyy-mm-dd');
    sh.getRange('D:D').setNumberFormat('#,##0');
    sh.getRange('F:F').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function listEntries_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const sh = getSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];

  const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const out = [];
  values.forEach(function (r, i) {
    if (r[1] === '' || r[3] === '') return; // 沒日期或金額的列略過
    let id = String(r[0]);
    if (!id) {
      // 直接在試算表手動輸入的列：補上 ID，網頁才能刪除它
      id = 'm' + Date.now().toString(36) + i;
      sh.getRange(i + 2, 1).setValue(id);
    }
    out.push({
      id: id,
      date: isDate_(r[1]) ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : String(r[1]),
      category: String(r[2] || '其他'),
      amount: Number(r[3]) || 0,
      note: String(r[4] || ''),
      createdAt: isDate_(r[5]) ? r[5].toISOString() : String(r[5] || '')
    });
  });
  return out;
}

function addEntry_(entry) {
  if (!entry) throw new Error('缺少資料');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) throw new Error('日期格式錯誤');
  const amount = Number(entry.amount);
  if (!isFinite(amount) || amount <= 0) throw new Error('金額必須大於 0');
  const category = String(entry.category || '其他').slice(0, 30);
  const note = safeText_(String(entry.note || '').slice(0, 200));
  const id = String(entry.id || Utilities.getUuid());

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_().appendRow([id, entry.date, safeText_(category), amount, note, new Date()]);
  } finally {
    lock.releaseLock();
  }
  return { id: id };
}

function deleteEntry_(id) {
  if (!id) throw new Error('缺少 ID');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = getSheet_();
    const last = sh.getLastRow();
    if (last < 2) throw new Error('找不到這筆資料');
    const ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === String(id)) {
        sh.deleteRow(i + 2);
        return { id: id };
      }
    }
    throw new Error('找不到這筆資料（可能已被刪除）');
  } finally {
    lock.releaseLock();
  }
}

// 試算表讀出的日期，在 V8 中 instanceof Date 有時會是 false，改用這個判斷
function isDate_(v) {
  return Object.prototype.toString.call(v) === '[object Date]' ||
    (v !== null && typeof v === 'object' && typeof v.getTime === 'function');
}

// 避免以 = + - @ 開頭的文字被試算表當成公式執行
function safeText_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
