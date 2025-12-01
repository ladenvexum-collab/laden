# LINE Bot Webhook 応答問題の調査依頼

## 概要
LINEボットがメッセージに応答しない問題を調査してほしい。現在、メッセージは既読になるが返信が来ない状態。

## システムアーキテクチャ

### 全体構成
```
LINE Platform → Vercel (Webhook Proxy) → Google Apps Script → Google Sheets
                                        ↓
                                   Gemini API
```

### 各コンポーネント

1. **LINE Bot設定**
   - Webhook URL: `https://raden-zeta.vercel.app/api/webhook`
   - Webhook検証: 成功（LINE Developers Consoleで確認済み）
   - チャットモード: OFF
   - 応答メッセージ: OFF
   - Webhook: ON

2. **Vercel Serverless Function** (`api/webhook.js`)
   - 役割: LINE署名検証 + GASへのプロキシ
   - 現在のエラー: `GAS_WEBHOOK_URL not configured!`
   - デプロイURL: `https://raden-zeta.vercel.app`
   - 最新コミット: `3625987` (生のリクエストボディで署名検証を実装)

3. **Google Apps Script**
   - WebアプリURL: `https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec`
   - プロジェクトID: `18xhY6gDz3unKn9Ed0m_jsU3XwxAOWTW90pifg7SLAr4Q65_eiZQHr79D`
   - 設定済みの値:
     - CHANNEL_SECRET
     - CHANNEL_ACCESS_TOKEN
     - GEMINI_API_KEY
     - SPREADSHEET_ID
   - エントリーポイント: `doPost(e)` 関数

4. **Gemini API**
   - モデル: Gemini 2.5 Pro
   - 用途: シフト情報の抽出

5. **Google Spreadsheet**
   - シフトデータの保存先

## 現在の状態

### 症状
1. LINEでメッセージを送信すると既読になる
2. ボットからの返信が一切ない
3. Vercelログに「GAS_WEBHOOK_URL not configured!」エラー

### 実施済みの修正
1. ✅ GAS 302リダイレクト問題 → Vercelプロキシ実装で解決
2. ✅ Webhook検証 → LINE Developers Consoleで成功確認
3. ✅ LINE署名検証の修正 → 生のリクエストボディで検証するよう修正（コミット3625987）
4. ✅ GAS設定値 → setupInitialConfig()実行済み
5. ✅ LINE設定 → チャットOFF、応答メッセージOFF、WebhookON

### 未解決の問題
- Vercel環境変数 `GAS_WEBHOOK_URL` が設定されていない
- そのため、署名検証後にGASへの転送が行われていない

## コードの詳細

### Vercel: api/webhook.js（最新版・コミット3625987）

**主要な処理フロー:**
```javascript
1. リクエスト受信
2. getRawBody(req) で生のボディを取得
3. LINE署名検証（Buffer使用）
4. イベントをパース
5. LINEに即座に200を返す
6. イベントがあればGASに転送（← ここでGAS_WEBHOOK_URLが必要）
```

**現在のエラー箇所:**
```javascript
if (events.length > 0 && GAS_WEBHOOK_URL) {
  // GASへ転送
} else {
  if (!GAS_WEBHOOK_URL) {
    console.error('GAS_WEBHOOK_URL not configured!'); // ← ここ
  }
}
```

**署名検証の実装（修正済み）:**
```javascript
// 生のボディを取得
const rawBody = await getRawBody(req);
const bodyString = rawBody.toString('utf8');

// 生のBufferで署名検証
if (!verifySignature(rawBody, signature)) {
  // 検証失敗
}

// 同じ文字列をパース
const bodyObj = JSON.parse(bodyString);
```

### GAS: Code.gs

**doPost エントリーポイント:**
```javascript
function doPost(e) {
  try {
    const body = e.postData ? e.postData.contents : '{}';
    const events = JSON.parse(body).events || [];

    if (events.length === 0) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: 'ok' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 署名検証
    const headers = e.postData.headers || {};
    const signature = headers['X-Line-Signature'] || headers['x-line-signature'];
    if (!signature || !verifySignature(body, signature)) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: 'ok' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // イベント処理
    events.forEach(event => handleEvent(event));

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok' })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
```

## 過去の問題と解決策

### 問題1: 302 Found エラー
**原因:** GAS WebアプリはPOSTリクエストをscript.googleusercontent.comにリダイレクトする。LINEはリダイレクトに従わない。
**解決:** Vercelプロキシを実装して、LINE → Vercel → GASの構成に変更。

### 問題2: 404 Not Found
**原因:** `api/webhook.js`と`vercel.json`が`DEV/ラデン/`サブディレクトリにあった。
**解決:** リポジトリルートに移動（コミット6d818df）。

### 問題3: Invalid signature（署名検証エラー）
**原因:** `req.body`をJSON.stringifyすると、ホワイトスペースやキー順序が変わり、HMACが不一致になる。
**解決:** `getRawBody(req)`で生のボディを取得し、Bufferのまま署名検証（コミット3625987）。

### 問題4: メッセージイベントが届かない
**原因:** LINEの「チャット」モードが有効だとWebhookにイベントが送られない。
**解決:** LINE Official Account Managerで「チャット」をOFFに設定。

## 必要な環境変数

### Vercel環境変数（未設定 ← 現在の問題）
```
LINE_CHANNEL_SECRET=<LINEのChannel Secret>
GAS_WEBHOOK_URL=https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec
```

### GASスクリプトプロパティ（設定済み）
```
CHANNEL_SECRET=<値設定済み>
CHANNEL_ACCESS_TOKEN=<値設定済み>
GEMINI_API_KEY=<値設定済み>
SPREADSHEET_ID=<値設定済み>
```

## ログ情報

### Vercelログの現在の出力
```
Received webhook request
Method: POST
Headers: {...}
Raw body length: XXX
Signature present: true
Body preview: {...}
CHANNEL_SECRET configured: Yes (length: XX)
✓ Signature verified successfully
Events count: 0 or N
GAS_WEBHOOK_URL not configured!  ← 問題
```

### 期待されるログ（修正後）
```
Received webhook request
✓ Signature verified successfully
Events count: 1
Forwarding to GAS: https://script.google.com/.../exec
GAS response status: 200
GAS response body: {"status":"ok"}
```

## 調査してほしいポイント

1. **環境変数設定の確認**
   - Vercelに `GAS_WEBHOOK_URL` と `LINE_CHANNEL_SECRET` を設定する手順
   - 設定後の再デプロイが必要か

2. **署名検証の正確性**
   - 現在の実装（Buffer使用）で正しいか
   - LINE公式ドキュメントとの比較

3. **GASへの転送ロジック**
   - `fetch(GAS_WEBHOOK_URL, ...)` の実装は適切か
   - タイムアウト設定は必要か

4. **エラーハンドリング**
   - GASからエラーが返ってきた場合の処理
   - LINEへの返信失敗時の処理

5. **デバッグ手順**
   - Vercelログの確認方法
   - GASログの確認方法（Logger.log）
   - LINE Messaging APIのログ

## 期待される動作フロー

1. ユーザーがLINEでメッセージ送信
2. LINE Platform → Vercel Webhook
3. Vercel: 署名検証 → OK
4. Vercel: LINEに200返却（既読になる）
5. Vercel: GASにPOST転送
6. GAS: イベント受信
7. GAS: Geminiでシフト抽出
8. GAS: LINE Messaging APIで確認メッセージ送信
9. ユーザー: 確認メッセージ受信

**現在止まっている箇所:** ステップ4と5の間（GAS_WEBHOOK_URL未設定のため転送されない）

## リポジトリ情報

- GitHubリポジトリ: `syun1077/raden`
- ブランチ: `main`
- 最新コミット: `3625987 Fix: 生のリクエストボディで署名検証を実装（LINE署名検証エラー修正）`
- Vercelプロジェクト: `raden-zeta`

## ファイル構成

```
C:\Users\kasyu\
├── api/
│   └── webhook.js          # Vercel serverless function
├── vercel.json             # Vercel設定
└── DEV/ラデン/
    └── gas-project/
        ├── Code.gs         # メインエントリーポイント
        ├── Config.gs       # 設定管理
        ├── LineAPI.gs      # LINE API呼び出し
        ├── GeminiAPI.gs    # Gemini API呼び出し
        ├── SessionManager.gs
        ├── SheetManager.gs
        └── PostbackHandler.gs
```

## 質問

1. Vercel環境変数を設定する最も確実な方法は？（CLI vs Dashboard）
2. 環境変数設定後、自動デプロイされるか、手動で`vercel --prod`が必要か？
3. 署名検証の実装に問題はないか？
4. GASへの転送で`await fetch()`を使っているが、LINEへの200返却後なので問題ないか？
5. 他に見落としている設定や問題はないか？

## 追加情報が必要な場合

- Vercelログの全文
- GASの実行ログ
- LINE Developers Consoleのログ
- 特定のコード部分の詳細

以上の情報をもとに、問題の根本原因と解決策を提案してください。
