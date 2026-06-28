// Google Apps Script API for Hamza Blog
// ضع هذا الكود داخل Extensions > Apps Script في Google Sheet جديد.
// غيّر API_TOKEN هنا، ثم ضع نفس القيمة داخل js/main.js في ADMIN_API_TOKEN.

const API_TOKEN = 'hamza-blog-secret';
const PROJECTS_SHEET = 'Projects';
const POSTS_SHEET = 'Posts';

const PROJECT_HEADERS = ['id', 'name', 'description', 'category', 'technologies', 'image', 'link', 'createdAt', 'updatedAt'];
const POST_HEADERS = ['id', 'title', 'description', 'category', 'date', 'content', 'createdAt', 'updatedAt'];

function doGet(e) {
  try {
    setupSheets();
    const action = (e.parameter.action || 'list').trim();

    if (action === 'ping') {
      return output({ ok: true, message: 'API is working' }, e.parameter.callback);
    }

    if (action === 'list') {
      return output({
        ok: true,
        projects: readSheet(PROJECTS_SHEET, PROJECT_HEADERS),
        posts: readSheet(POSTS_SHEET, POST_HEADERS)
      }, e.parameter.callback);
    }

    return output({ ok: false, message: 'Unknown GET action' }, e.parameter.callback);
  } catch (err) {
    return output({ ok: false, message: String(err.message || err) }, e && e.parameter && e.parameter.callback);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    setupSheets();
    const p = e.parameter || {};

    if (p.token !== API_TOKEN) {
      return output({ ok: false, message: 'Invalid token' });
    }

    if (p.action === 'saveProject') {
      const item = {
        id: p.id || makeId('project'),
        name: p.name || '',
        description: p.description || '',
        category: p.category || 'web',
        technologies: p.technologies || '',
        image: p.image || '',
        link: p.link || ''
      };
      upsertRow(PROJECTS_SHEET, PROJECT_HEADERS, item);
      return output({ ok: true, project: item });
    }

    if (p.action === 'deleteProject') {
      deleteById(PROJECTS_SHEET, p.id);
      return output({ ok: true });
    }

    if (p.action === 'savePost') {
      const item = {
        id: p.id || makeId('post'),
        title: p.title || '',
        description: p.description || '',
        category: p.category || '',
        date: p.date || '',
        content: p.content || ''
      };
      upsertRow(POSTS_SHEET, POST_HEADERS, item);
      return output({ ok: true, post: item });
    }

    if (p.action === 'deletePost') {
      deleteById(POSTS_SHEET, p.id);
      return output({ ok: true });
    }

    return output({ ok: false, message: 'Unknown POST action' });
  } catch (err) {
    return output({ ok: false, message: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function setupSheets() {
  getOrCreateSheet(PROJECTS_SHEET, PROJECT_HEADERS);
  getOrCreateSheet(POSTS_SHEET, POST_HEADERS);
}

function getOrCreateSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);

  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const needsHeaders = firstRow.join('') === '' || firstRow[0] !== headers[0];
  if (needsHeaders) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readSheet(name, headers) {
  const sheet = getOrCreateSheet(name, headers);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values
    .filter(row => row[0])
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => obj[h] = row[i] || '');
      return obj;
    })
    .reverse();
}

function upsertRow(name, headers, item) {
  const sheet = getOrCreateSheet(name, headers);
  const now = new Date().toISOString();
  const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().flat() : [];
  const foundIndex = ids.indexOf(item.id);

  let createdAt = now;
  if (foundIndex !== -1) {
    const rowNumber = foundIndex + 2;
    const oldCreatedAtCol = headers.indexOf('createdAt') + 1;
    createdAt = sheet.getRange(rowNumber, oldCreatedAtCol).getValue() || now;
  }

  const rowObject = Object.assign({}, item, { createdAt, updatedAt: now });
  const row = headers.map(h => rowObject[h] || '');

  if (foundIndex !== -1) {
    sheet.getRange(foundIndex + 2, 1, 1, headers.length).setValues([row]);
  } else {
    sheet.appendRow(row);
  }
}

function deleteById(name, id) {
  if (!id) return;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return;
  const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().flat();
  const foundIndex = ids.indexOf(id);
  if (foundIndex !== -1) sheet.deleteRow(foundIndex + 2);
}

function makeId(prefix) {
  return prefix + '-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
}

function output(data, callback) {
  const json = JSON.stringify(data);
  if (callback) {
    return ContentService
      .createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}
