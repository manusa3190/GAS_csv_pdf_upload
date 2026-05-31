const GEMINI_MODEL = 'gemini-3.1-flash-lite';
const GEMINI_API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;


const SCHEMA = {
  type: 'OBJECT',
  properties: {
    注文日: { type: 'STRING' },
    発注先: { type: 'STRING' },
    金額: { type: 'NUMBER' },
  },
  required: ['注文日', '発注先', '金額'],
};

const OCR_PROMPT = `
添付の PDF を読み取り、次の JSON スキーマどおりに出力してください。

${JSON.stringify(SCHEMA)}
`

/**
 * PDF を Gemini で読み取り、JSON を返す（Drive には保存しない）。
 * @param {Object} form file input name="pdf"
 * @returns {Object}
 */
function readPdf(form) {
  const blob = form.pdf
  // 必要に応じてblobが空だったときの処理や、PDF以外が添付されてきたときの処理を記述
  if (!blob) {
    throw new Error('PDFが添付されていません。');
  }

  // GEMINI_API_KEY はスクリプトプロパティで設定しておく
  const geminiApiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEYがセットされていません。スクリプトプロパティで設定してください。');
  }

  const payload = {
    contents: [{
      parts: [
        { text: OCR_PROMPT },
        {
          inline_data: {
            mime_type: 'application/pdf',
            data: Utilities.base64Encode(blob.getBytes()),
          },
        },
      ],
    }],
    // 参考
    // https://ai.google.dev/gemini-api/docs/structured-output?hl=ja&_gl=1*yyrgbw*_up*MQ..*_ga*OTcxODgyOTU5LjE3Nzk1MjY3NTE.*_ga_P1DBVKWT6V*czE3Nzk1MjY3NTAkbzEkZzAkdDE3Nzk1MjY3NTAkajYwJGwwJGgxMzI1NzkxMjg5&example=recipe#rest_2
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema:SCHEMA,
    },
  };

  const response = UrlFetchApp.fetch(
    `${GEMINI_API_URL}?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
    }
  );

  const text = JSON.parse(response.getContentText()).candidates[0].content.parts[0].text;
  return JSON.parse(text);
}

/**
 * 確認済みデータをスプレッドシートに保存し、PDF を Drive に保存する。
 * 読み取り時点では Drive に保存しない。PDF はこの呼び出し時の form.pdf のみ使用する。
 * @param {Object} form pdf, dataJson（文字列）
 * @returns {{name: string, url: string, id: string}}
 */
function saveRecord(form) {
  const blob = form.pdf;
  const formData = JSON.parse(form.dataJson);

  // スクリプトプロパティでDRIVE_FOLDER_IDが設定されていたら、そのフォルダに保存する
  const folderId = PropertiesService.getScriptProperties().getProperty('DRIVE_FOLDER_ID');

  const driveFile = folderId
    ? DriveApp.getFolderById(folderId).createFile(blob)
    : DriveApp.createFile(blob);

  // スプレッドシートの列名と、読み取ったデータを結合して、dataオブジェクトを作成する
  const data = {
    注文日: formData['注文日'],
    発注先: formData['発注先'],
    金額: formData['金額'],
    請求書URL: driveFile.getUrl(),
    更新日時: new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }), // 日本時間で表示
  };

  const sheet = SpreadsheetApp.getActiveSheet();
  sheet.appendRow(Object.values(data));

  return data;
}
