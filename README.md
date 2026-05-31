# GAS_csv_pdf_upload

Google スプレッドシート上のモーダルから PDF / CSV をアップロードし、Gemini API で内容を読み取って、確認後にスプレッドシートと Google Drive へ保存する [Google Apps Script](https://developers.google.com/apps-script) のスキャフォールドです。[clasp](https://github.com/google/clasp) でローカル開発します。

## 機能

- PDF アップロード → Gemini で項目抽出 → 確認・編集 → スプレッドシート + Drive へ保存
- CSV アップロード（UI は用意済み、サーバー側は用途に合わせてカスタマイズ）
- 読み取り項目は `pdf_upload.js` のプロンプトを変更するだけで差し替え可能

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. clasp の認証とプロジェクト紐付け

```bash
npm run clasp:login
cp .clasp.json.example .clasp.json
# .clasp.json の scriptId を自分の Apps Script プロジェクト ID に書き換える
```

Apps Script プロジェクト ID は [スクリプトエディタ](https://script.google.com/) → プロジェクト設定 → 「ID」から確認できます。

新規作成する場合:

```bash
npx clasp create --type sheets --title "PDF Upload" --rootDir src
```

### 3. スクリプトプロパティ（GAS 側）

Apps Script エディタ → プロジェクト設定 → スクリプトプロパティで設定します。

| キー | 必須 | 説明 |
|---|---|---|
| `GEMINI_API_KEY` | はい | Gemini API キー |
| `DRIVE_FOLDER_ID` | いいえ | PDF 保存先フォルダ ID（未設定時はマイドライブ直下） |

### 4. デプロイ

```bash
npm run clasp:push
```

スプレッドシートを開き、カスタムメニュー「オリジナルメニュー」から PDF / CSV アップロードを実行してください。

## 開発コマンド

```bash
npm run clasp:login   # Google 認証（初回）
npm run clasp:push    # ローカル src/ を GAS に反映
npm run clasp:pull    # GAS からローカルへ取得
npm run clasp:open    # ブラウザでスクリプトエディタを開く
npm run clasp:status  # ローカルと GAS の差分を表示
```

ローカルテストランナーはありません。`clasp push` 後、スプレッドシート上で動作確認します。

## プロジェクト構成

```
src/
├── webpage.js           # メニュー・モーダル起動
├── pdf_upload.js        # PDF 読み取り・保存（カスタマイズの中心）
├── pdf_upload_form.html # PDF アップロード UI
├── csv_upload.js        # CSV 処理
├── csv_upload_form.html # CSV アップロード UI
├── Stylesheet.html      # 共通 CSS
└── appsscript.json      # GAS マニフェスト
docs/                    # 詳細な説明書（日本語）
```

## カスタマイズ

用途ごとに `src/pdf_upload.js` を編集します。

1. **`OCR_PROMPT`** — 抽出したい項目を記述
2. **`readPdf` の `responseSchema`** — 固定フィールドに制約（任意）
3. **`saveRecord` の `data` オブジェクト** — スプレッドシート列へのマッピング

フロントエンドはサーバーが返す `fields` を自動描画するため、抽出ロジックだけ変える場合は HTML の変更は通常不要です。

## ドキュメント

- [PDF アップロード説明書](docs/pdf_upload説明書.md)
- [CSV アップロード説明書](docs/csv_upload説明書.md)

## ライセンス

ISC
