function doPost(e) {
  let params;

  try {
    params = JSON.parse(e.postData.contents);
  } catch {
    return json({ status: "error", message: "Invalid JSON" });
  }

  const { action, type, data } = params;
  if (!type) return json({ status: "error", message: "Missing sheet type" });

  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName(type) || ss.insertSheet(type);

  /* ========= SAVE ========= */
  if (action === "SAVE") {

    // Allow empty data to clear the sheet (Fix for handling deletions)
    if (!Array.isArray(data)) {
        return json({ status: "error", message: "Data must be an array" });
    }

    if (data.length === 0) {
        sheet.clearContents();
        return json({ status: "success", rows: 0, message: "Sheet cleared" });
    }

    const headers = Object.keys(data[0]);
    const values = [headers];

    data.forEach(obj => {
      values.push(headers.map(h => obj[h] ?? ""));
    });

    sheet.clearContents();
    sheet.getRange(1, 1, values.length, values[0].length).setValues(values);

    return json({ status: "success", rows: data.length });
  }

  /* ========= GET ========= */
  if (action === "GET") {
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2 || lastCol === 0) {
      return json([]); // empty
    }

    const range = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    const headers = range[0];
    const result = [];

    for (let i = 1; i < range.length; i++) {
        const row = {};
        // Only map if the row is not completely empty
        if (range[i].some(cell => cell !== "")) {
            headers.forEach((h, j) => row[h] = range[i][j]);
            result.push(row);
        }
    }

    return json(result);
  }

  return json({ status: "error", message: "Unknown action" });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
    return ContentService.createTextOutput("Backend Active");
}
