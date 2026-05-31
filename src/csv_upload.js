const KEEP_COLUMNS = new Map([
  // もとの列名：加工後の列名
  ['観測所番号','観測所番号'],
  ['都道府県','都道府県'],
  ['現在値(mm)','現在値'],
])


/**
 * アップロードされたCSVを加工し、プレビュー用データを返す（Driveには保存しない）。
 * @param {Object} form file input name="csv"
 * @returns {{ headers: string[], rows: string[][], originalRowCount: number }}
 */
function processCSV(form) {
  const blob    = form.csv;
  const allRows = Utilities.parseCsv(blob.getDataAsString('Shift_JIS'));

  // ---- ここから用途に合わせて編集 ----  

  const columns = allRows.shift();

  // 列の加工：KEEP_COLUMNSに指定された列だけを残し、不要な列を削除する。
  let items = allRows.map(row => {
    return columns.reduce((items, colName, idx)=>{
      if (KEEP_COLUMNS.has(colName)) {
        const key = KEEP_COLUMNS.get(colName);
        return Object.assign(items, { [key]: row[idx] });
      }else{
        return items;
      }
    }, {})
  })

  // 行の加工：条件を満たす行にフィルタリング
  items = items.filter(item => item['都道府県'] == '大阪府');

  // ---- ここまで ----

  return items;
}

/**
 * 加工済みデータをスプレッドシートに保存し、元CSVをDriveに保存する。
 * @param {Object} form csv, dataJson（文字列）
 * @returns {{ name: string, url: string, rowCount: number }}
 */
function saveCSV(form) {
  const blob     = form.csv;
  let {headers, rows} = JSON.parse(form.dataJson);

  const folderId = PropertiesService.getScriptProperties().getProperty('DRIVE_FOLDER_ID');
  const driveFile = folderId
    ? DriveApp.getFolderById(folderId).createFile(blob)
    : DriveApp.createFile(blob);

  const ファイルURL = driveFile.getUrl();
  const 更新日時 = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });

  rows = rows.map(row => [...row, ファイルURL, 更新日時]);

  // スプレッドシートにデータを追加
  const sheet = SpreadsheetApp.getActiveSheet();
  const rangeForData = sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length);
  rangeForData.setValues(rows);  

  return rows;
}
