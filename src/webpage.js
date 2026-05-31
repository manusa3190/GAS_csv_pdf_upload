/**
 * Web アプリのエントリ。index.html を表示する。
 * @returns {GoogleAppsScript.HTML.HtmlOutput}
 */

function onOpen(){
  const ui = SpreadsheetApp.getUi()

  ui.createMenu('オリジナルメニュー')
    .addItem('PDFアップロード','showPDFUploaderModal')
    .addItem('csvアップロード','showcsvUploaderModal')
    .addToUi()
}

function showPDFUploaderModal(){
  const template = HtmlService.createTemplateFromFile('pdf_upload_form')
  const html = template.evaluate().setWidth(1000).setHeight(800)

  const ui = SpreadsheetApp.getUi()
  ui.showModalDialog(html, 'PDFアップロード')

  // アクティブシートを「シート1」にする
  const targetSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('シート1');
  SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(targetSheet);
}

function showcsvUploaderModal(){
  const template = HtmlService.createTemplateFromFile('csv_upload_form')
  const html = template.evaluate().setWidth(1000).setHeight(800)

  const ui = SpreadsheetApp.getUi()
  ui.showModalDialog(html, 'csvアップロード')
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename)
      .getContent();
}
