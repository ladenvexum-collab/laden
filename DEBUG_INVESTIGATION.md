# LINE Bot 返信が来ない問題の詳細調査依頼

## 緊急度
**最高** - システムは動作しているが、ユーザーに返信が届かない

## 問題の概要
LINEボットがメッセージを受信し（既読になる）、内部処理も成功しているが、ユーザーへの返信が来ない。

---

## システム構成

### アーキテクチャ
```
LINE Platform
  ↓ Webhook (POST)
Vercel Serverless Function (api/webhook.js)
  ↓ Proxy + Signature Verification
Google Apps Script (doPost)
  ↓ Process Event
  ├─ Gemini API (シフト情報抽出)
  ├─ Session Manager (セッション保存)
  └─ LINE Messaging API (返信送信)
```

### 技術スタック
- **Vercel**: Node.js Serverless Function (webhook proxy)
- **Google Apps Script**: Backend処理、Gemini/LINE API呼び出し
- **LINE Messaging API**: Reply API使用
- **Gemini API**: テキスト解析

---

## 現在の状態

### ✅ 動作している部分
1. **LINE → Vercel**: Webhook正常受信
2. **Vercel署名検証**: HMAC-SHA256検証成功
3. **Vercel → GAS**: HTTPリクエスト送信成功
4. **GAS doPost実行**: イベント受信・パース成功
5. **GASイベント処理**: `handleEvent()` → `handleTextMessage()` 呼び出し成功

### ❌ 動作していない部分
- **LINE返信**: ユーザーに返信が届かない

### ❓ 不明な部分
- GAS内部の処理（Gemini API、Session、LINE Reply API）がどこまで成功しているか
- 最新のログでGASレスポンスが表示されない（タイムアウト？）

---

## 最新のログ出力

### Vercelログ（2025-11-19 12:19:06）
```
Received webhook request
Method: POST
Raw body length: 794
Signature present: true
CHANNEL_SECRET configured: Yes (length: 32 )
✓ Signature verified successfully
Events count: 1
Event 0: {
  type: 'message',
  messageType: 'text',
  text: 'ん',
  timestamp: 1763554746294,
  source: { type: 'user', userId: 'U280193d013330efc71cf722e881478d7' }
}
Forwarding to GAS: https://script.google.com/macros/s/AKfycbxN63IDONgYTEnid0NuIyVF5zLPV9X6letPjb3y2rHJP3vUfcDhLf2YBFSB9Lqg3rGB/exec
```

**注目:** `GAS response status` と `GAS response body` が表示されていない
→ GASがタイムアウトしているか、レスポンスが返ってきていない

### 前回のGASログ（2025-11-19 12:16:29）
```json
{
  "status": "ok",
  "logs": [
    "=== doPost START at 2025-11-19T12:16:29.051Z ===",
    "Has postData: true",
    "Raw body length: 792",
    "Events count: 1",
    "Event 0 type: message",
    "Event 0 message type: text",
    "Event 0 text: あ",
    "Event 0 replyToken: d397903137e44104a2711a8935eb136a",
    "Event 0 userId: U280193d013330efc71cf722e881478d7",
    "Signature verification: Skipped (already verified by Vercel proxy)",
    "Starting event processing...",
    "Processing event 0...",
    "Event 0 processed successfully",
    "=== doPost END - SUCCESS ==="
  ]
}
```

**問題:** `Event 0 processed successfully` と出ているが、内部処理（handleTextMessage）のログが出ていない
→ ログが途中で切れている、またはログ配列が正しく渡されていない可能性

---

## コード詳細

### 1. Vercel Webhook Proxy (`api/webhook.js`)

**役割:** LINE署名検証 + GASへプロキシ

```javascript
const crypto = require('crypto');
const fetch = require('node-fetch');

const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const GAS_WEBHOOK_URL = process.env.GAS_WEBHOOK_URL;

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function verifySignature(body, signature) {
  const bodyBuffer = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const hash = crypto.createHmac('sha256', CHANNEL_SECRET)
    .update(bodyBuffer)
    .digest('base64');
  return hash === signature;
}

module.exports = async (req, res) => {
  // 環境変数チェック
  if (!GAS_WEBHOOK_URL || !CHANNEL_SECRET) {
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  // 生のボディ取得
  const rawBody = await getRawBody(req);
  const bodyString = rawBody.toString('utf8');
  const signature = req.headers['x-line-signature'];

  // 署名検証
  if (!signature || !verifySignature(rawBody, signature)) {
    return res.status(200).json({ status: 'ok', message: 'Invalid signature' });
  }

  const bodyObj = JSON.parse(bodyString);
  const events = bodyObj.events || [];

  // GASに転送（LINEレスポンス前に実行）
  if (events.length > 0 && GAS_WEBHOOK_URL) {
    console.log('Forwarding to GAS:', GAS_WEBHOOK_URL);
    try {
      const gasResponse = await fetch(GAS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Line-Signature': signature, // 転送（GASでは受信できない）
        },
        body: bodyString,
      });

      console.log('GAS response status:', gasResponse.status);
      const gasData = await gasResponse.text();
      console.log('GAS response body:', gasData);

      if (!gasResponse.ok) {
        console.error('GAS returned error status:', gasResponse.status);
      }
    } catch (error) {
      console.error('Error forwarding to GAS:', error.message);
      console.error('Error stack:', error.stack);
    }
  }

  // LINEに200を返す
  return res.status(200).json({ status: 'ok' });
};
```

**現在の問題点:**
- `GAS response status` と `GAS response body` がログに出ない
- GASがタイムアウトしている可能性（デフォルト30秒）

---

### 2. GAS Entry Point (`Code.gs` - doPost)

**役割:** イベント受信 → 処理 → ログをレスポンスで返す

```javascript
function doPost(e) {
  const logs = [];
  logs.push('=== doPost START at ' + new Date().toISOString() + ' ===');

  try {
    const raw = e.postData && e.postData.contents;
    logs.push('Raw body length: ' + (raw ? raw.length : 0));

    const body = raw || '{}';
    const bodyObj = JSON.parse(body);
    const events = bodyObj.events || [];
    logs.push('Events count: ' + events.length);

    if (events.length === 0) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: 'ok', logs: logs })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // イベント詳細ログ
    events.forEach((event, index) => {
      logs.push('Event ' + index + ' type: ' + event.type);
      if (event.message) {
        logs.push('Event ' + index + ' message type: ' + event.message.type);
        logs.push('Event ' + index + ' text: ' + (event.message.text || 'N/A'));
      }
      logs.push('Event ' + index + ' replyToken: ' + (event.replyToken || 'N/A'));
      logs.push('Event ' + index + ' userId: ' + (event.source && event.source.userId ? event.source.userId : 'N/A'));
    });

    // 署名検証スキップ（Vercelで検証済み）
    logs.push('Signature verification: Skipped (already verified by Vercel proxy)');

    // イベント処理
    logs.push('Starting event processing...');
    events.forEach((event, index) => {
      logs.push('Processing event ' + index + '...');
      try {
        handleEvent(event, logs); // ★ ここでlogs配列を渡している
        logs.push('Event ' + index + ' processed successfully');
      } catch (eventError) {
        logs.push('ERROR processing event ' + index + ': ' + eventError.toString());
        logs.push('Event error stack: ' + (eventError.stack || 'no stack'));
      }
    });

    logs.push('=== doPost END - SUCCESS ===');
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok', logs: logs })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    logs.push('=== doPost END - ERROR ===');
    logs.push('Error: ' + error.toString());
    logs.push('Error stack: ' + (error.stack || 'no stack'));

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', logs: logs, error: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
```

**現在の問題点:**
- `Event 0 processed successfully` が表示される
- しかし `handleEvent()` 内部のログ（`handleTextMessage called` など）が表示されない
- ログ配列が正しく渡されていない可能性

---

### 3. Event Handler (`Code.gs` - handleEvent)

```javascript
function handleEvent(event, logs) {
  const replyToken = event.replyToken;

  try {
    logs.push('  handleEvent called for type: ' + event.type);

    // Postback イベント処理
    if (event.type === 'postback') {
      logs.push('  Routing to handlePostbackEvent');
      handlePostbackEvent(event, logs);
      return;
    }

    // メッセージイベント処理
    if (event.type !== 'message') {
      logs.push('  Non-message event, skipping: ' + event.type);
      return;
    }

    const messageType = event.message.type;
    const userId = event.source.userId;

    logs.push('  Message type: ' + messageType);
    logs.push('  User ID: ' + userId);

    if (messageType === 'text') {
      logs.push('  Routing to handleTextMessage');
      handleTextMessage(event, logs); // ★ ここでlogs配列を渡している
    } else if (messageType === 'image') {
      logs.push('  Routing to handleImageMessage');
      handleImageMessage(event, logs);
    } else {
      logs.push('  Unsupported message type: ' + messageType);
      replyMessage(replyToken, [{
        type: 'text',
        text: 'テキストまたは画像でシフト情報を送信してください。'
      }]);
    }

    logs.push('  handleEvent completed');

  } catch (error) {
    logs.push('  ERROR in handleEvent: ' + error.toString());
    logs.push('  Stack: ' + (error.stack || 'no stack'));
    replyMessage(replyToken, [{
      type: 'text',
      text: 'エラーが発生しました。もう一度お試しください。'
    }]);
  }
}
```

**期待される動作:**
- `handleEvent called for type: message` がログに追加される
- `Message type: text` がログに追加される
- `Routing to handleTextMessage` がログに追加される

**実際の動作:**
- これらのログが表示されていない
- `Event 0 processed successfully` だけが表示される

**考えられる原因:**
1. `handleEvent(event, logs)` が呼ばれていない（シグネチャミスマッチ？）
2. `handleEvent()` 内で例外が発生しているが、try-catchで捕捉されログに追加される前に処理が終了している
3. JavaScriptの配列参照の問題（logsが正しく渡されていない）

---

### 4. Text Message Handler (`Code.gs` - handleTextMessage)

```javascript
function handleTextMessage(event, logs) {
  const text = event.message.text;
  const replyToken = event.replyToken;
  const userId = event.source.userId;
  const messageId = event.message.id;

  logs.push('    handleTextMessage called');
  logs.push('    Text: "' + text + '"');
  logs.push('    Reply Token: ' + replyToken);

  try {
    // Gemini でシフト情報を抽出
    logs.push('    Calling Gemini API...');
    const extractedItems = extractShiftInfoFromText(text); // ★ ここでGemini API呼び出し
    logs.push('    Extracted items count: ' + extractedItems.length);

    // セッションに保存
    logs.push('    Saving session...');
    const sessionId = saveSession(userId, messageId, extractedItems);
    logs.push('    Session ID: ' + sessionId);

    // 確認メッセージを送信
    logs.push('    Sending confirmation message...');
    sendConfirmationMessage(replyToken, sessionId, extractedItems); // ★ ここでLINE Reply API呼び出し
    logs.push('    handleTextMessage completed');

  } catch (error) {
    logs.push('    ERROR in handleTextMessage: ' + error.toString());
    logs.push('    Stack: ' + (error.stack || 'no stack'));
    throw error;
  }
}
```

**処理フロー:**
1. Gemini APIでテキスト解析（`extractShiftInfoFromText()`）
2. セッション保存（`saveSession()`）
3. LINE返信送信（`sendConfirmationMessage()`）

**問題の可能性:**
- Gemini API呼び出しがタイムアウト
- LINE Messaging APIの呼び出しが失敗
- 環境変数（GEMINI_API_KEY, CHANNEL_ACCESS_TOKEN）が未設定

---

## 関連ファイル

### GAS関連ファイル（gas-project/）
- `Code.gs` - メインエントリーポイント
- `Config.gs` - 環境変数管理（PropertiesService）
- `GeminiAPI.gs` - Gemini API呼び出し
- `LineAPI.gs` - LINE Messaging API（Reply API）
- `SessionManager.gs` - セッション管理
- `PostbackHandler.gs` - Postbackイベント処理
- `SheetManager.gs` - Google Sheets操作

### 設定ファイル
- `appsscript.json` - GASプロジェクト設定

### Vercel関連
- `api/webhook.js` - Serverless Function
- `vercel.json` - デプロイ設定
- `package.json` - 依存関係（node-fetch）

---

## 環境変数

### Vercel環境変数
```
GAS_WEBHOOK_URL = https://script.google.com/macros/s/AKfycbxN63IDONgYTEnid0NuIyVF5zLPV9X6letPjb3y2rHJP3vUfcDhLf2YBFSB9Lqg3rGB/exec
LINE_CHANNEL_SECRET = [設定済み・32文字]
```

### GAS環境変数（PropertiesService）
必要な環境変数:
```
CHANNEL_SECRET = [LINE Channel Secret]
CHANNEL_ACCESS_TOKEN = [LINE Channel Access Token]
GEMINI_API_KEY = [Gemini API Key]
SPREADSHEET_ID = [Google Sheets ID]
```

**確認すべき点:**
- これらの環境変数がGASで正しく設定されているか
- `Config.gs` の `checkConfig()` 関数を実行して確認

---

## デバッグ履歴

### 解決済みの問題
1. ✅ Vercel環境変数が読み込めない → Dashboard設定で解決
2. ✅ LINE署名検証失敗 → 生のBufferを使用して解決
3. ✅ `fetch failed` エラー → node-fetch追加で解決
4. ✅ GASレスポンスログが出ない → GAS転送をLINEレスポンス前に実行して解決
5. ✅ GAS署名検証失敗 → Vercelで検証済みのためスキップ

### 未解決の問題
1. ❌ GAS内部処理のログが表示されない
2. ❌ LINE返信が送信されない
3. ❌ 最新のログでGASレスポンスが表示されない（タイムアウト？）

---

## 調査が必要な項目

### 優先度：最高
1. **GAS内部ログが表示されない原因**
   - `handleEvent()` が実際に呼ばれているか
   - `logs` 配列が正しく渡されているか
   - try-catchで例外が捕捉されているか

2. **GASタイムアウトの可能性**
   - Gemini API呼び出しが30秒以内に完了するか
   - Vercel側でタイムアウト設定を確認（vercel.json: maxDuration: 10秒）

3. **LINE Messaging API呼び出しの確認**
   - `replyMessage()` 関数が正しく動作しているか
   - CHANNEL_ACCESS_TOKENが正しく設定されているか
   - LINE APIのレスポンスを確認

### 優先度：高
4. **Gemini API呼び出しの確認**
   - GEMINI_API_KEYが設定されているか
   - `extractShiftInfoFromText()` が例外を投げていないか

5. **GAS環境変数の確認**
   - `Config.gs` の `checkConfig()` を手動実行
   - 全ての必須環境変数が設定されているか

### 優先度：中
6. **GASデプロイメント設定**
   - 「ウェブアプリ」として正しくデプロイされているか
   - 「全員（匿名ユーザーを含む）」でアクセス可能か

---

## 次のステップ（推奨）

### ステップ1: 最小限のテスト実装
GAS側を以下のように簡略化して、LINE返信だけをテスト：

```javascript
function handleTextMessage(event, logs) {
  const replyToken = event.replyToken;

  logs.push('    handleTextMessage called');
  logs.push('    replyToken: ' + replyToken);

  try {
    // Gemini APIをスキップ
    logs.push('    Skipping Gemini API (test mode)');

    // セッションをスキップ
    logs.push('    Skipping session save (test mode)');

    // 直接返信
    logs.push('    Sending test reply...');
    replyMessage(replyToken, [{
      type: 'text',
      text: 'テストメッセージ'
    }]);
    logs.push('    Reply sent successfully');

  } catch (error) {
    logs.push('    ERROR: ' + error.toString());
    logs.push('    Stack: ' + (error.stack || 'no stack'));
    throw error;
  }
}
```

**期待される結果:**
- LINEで「テストメッセージ」という返信が来る
- ログに `Sending test reply...` と `Reply sent successfully` が表示される

**もし返信が来なければ:**
- `replyMessage()` 関数に問題がある
- CHANNEL_ACCESS_TOKENが未設定または間違っている
- LINE APIへのリクエストが失敗している

### ステップ2: LINE API呼び出しのログを追加
`LineAPI.gs` の `replyMessage()` 関数にログを追加：

```javascript
function replyMessage(replyToken, messages) {
  const CHANNEL_ACCESS_TOKEN = PropertiesService.getScriptProperties().getProperty('CHANNEL_ACCESS_TOKEN');

  Logger.log('replyMessage called');
  Logger.log('replyToken: ' + replyToken);
  Logger.log('CHANNEL_ACCESS_TOKEN present: ' + !!CHANNEL_ACCESS_TOKEN);

  const url = 'https://api.line.me/v2/bot/message/reply';
  const payload = {
    replyToken: replyToken,
    messages: messages
  };

  Logger.log('Payload: ' + JSON.stringify(payload));

  const options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + CHANNEL_ACCESS_TOKEN
    },
    payload: JSON.stringify(payload)
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    Logger.log('LINE API response status: ' + response.getResponseCode());
    Logger.log('LINE API response body: ' + response.getContentText());
  } catch (error) {
    Logger.log('LINE API error: ' + error.toString());
    throw error;
  }
}
```

### ステップ3: GAS環境変数を確認
GASエディタで以下のスクリプトを実行：

```javascript
function debugConfig() {
  const props = PropertiesService.getScriptProperties();

  const keys = ['CHANNEL_SECRET', 'CHANNEL_ACCESS_TOKEN', 'GEMINI_API_KEY', 'SPREADSHEET_ID'];

  keys.forEach(key => {
    const value = props.getProperty(key);
    Logger.log(key + ': ' + (value ? 'SET (length: ' + value.length + ')' : 'NOT SET'));
  });
}
```

---

## ログファイル

### 最新のVercelログ（完全版）
```
=== Environment Variables Debug ===
VERCEL_ENV: production
NODE_ENV: production
Env presence: { GAS_WEBHOOK_URL: true, LINE_CHANNEL_SECRET: true }
===================================
Received webhook request
Method: POST
Raw body length: 794
Signature present: true
Body preview: {"destination":"U39b195bf2b4cac151749cc12fe19e3ab","events":[{"type":"message","message":{"type":"text","id":"588416294740034353",...
CHANNEL_SECRET configured: Yes (length: 32 )
✓ Signature verified successfully
Events count: 1
Event 0: {
  type: 'message',
  messageType: 'text',
  text: 'ん',
  timestamp: 1763554746294,
  source: { type: 'user', userId: 'U280193d013330efc71cf722e881478d7' }
}
Forwarding to GAS: https://script.google.com/macros/s/AKfycbxN63IDONgYTEnid0NuIyVF5zLPV9X6letPjb3y2rHJP3vUfcDhLf2YBFSB9Lqg3rGB/exec
[ここでログが終わっている - GAS response status/bodyが出ていない]
```

### 前回のGASログ（完全版）
```json
{
  "status": "ok",
  "logs": [
    "=== doPost START at 2025-11-19T12:16:29.051Z ===",
    "Has postData: true",
    "Raw body length: 792",
    "Raw body preview: {\"destination\":\"U39b195bf2b4cac151749cc12fe19e3ab\",\"events\":[{\"type\":\"message\",\"message\":{\"type\":\"text\",\"id\":\"588416028318106027\",\"quoteToken\":\"8tZbvM3-Av1hJLMFCns04FSUlOX6qFdYW2n5gDD840derekEsK2-LvZv",
    "Parsed body keys: destination, events",
    "Events count: 1",
    "Event 0 type: message",
    "Event 0 message type: text",
    "Event 0 text: あ",
    "Event 0 replyToken: d397903137e44104a2711a8935eb136a",
    "Event 0 userId: U280193d013330efc71cf722e881478d7",
    "Signature verification: Skipped (already verified by Vercel proxy)",
    "Starting event processing...",
    "Processing event 0...",
    "Event 0 processed successfully",
    "=== doPost END - SUCCESS ==="
  ]
}
```

**重要な気づき:**
- `handleEvent()` 内部のログ（`handleEvent called for type: message` など）が**一切表示されていない**
- `Event 0 processed successfully` が表示されている = try-catchで例外が捕捉されていない
- しかし内部処理のログが出ていない = ログ配列が渡されていない可能性

---

## 質問

1. **GAS内部ログが表示されない原因は何か？**
   - JavaScriptの配列参照の問題？
   - handleEvent()のシグネチャミスマッチ？

2. **最新のログでGASレスポンスが表示されない理由は？**
   - GASがタイムアウト？（30秒制限）
   - Vercel側のタイムアウト？（maxDuration: 10秒）

3. **LINE返信が送信されない根本原因は？**
   - replyMessage()が呼ばれていない？
   - CHANNEL_ACCESS_TOKENが未設定？
   - LINE APIリクエストが失敗？

4. **handleEvent()は本当に実行されているか？**
   - try-catchで `Event 0 processed successfully` が出ている
   - しかし内部のlogs.push()が反映されていない
   - 配列の参照渡しに問題がある？

---

## 期待される動作（正常時）

### Vercelログ
```
Forwarding to GAS: https://script.google.com/.../exec
GAS response status: 200
GAS response body: {
  "status": "ok",
  "logs": [
    "=== doPost START at ...",
    "Starting event processing...",
    "Processing event 0...",
    "  handleEvent called for type: message",
    "  Message type: text",
    "  Routing to handleTextMessage",
    "    handleTextMessage called",
    "    Text: \"こんにちは\"",
    "    Calling Gemini API...",
    "    Extracted items count: 0",
    "    Saving session...",
    "    Session ID: xxx",
    "    Sending confirmation message...",
    "    handleTextMessage completed",
    "  handleEvent completed",
    "Event 0 processed successfully",
    "=== doPost END - SUCCESS ==="
  ]
}
```

### LINEでの返信
ユーザーに以下のようなメッセージが届く：
```
シフト情報を読み取れませんでした。
もう一度「日付」と「時間」が分かるように送信してください。
```

---

## その他の情報

### Gitリポジトリ
- リポジトリ: `syun1077/raden`
- ブランチ: `main`
- 最新コミット: `0d1df61 Fix: GASへの転送時にX-Line-Signatureヘッダーを追加`

### デプロイメント
- Vercel URL: `https://raden-zeta.vercel.app`
- GAS Web App URL: `https://script.google.com/macros/s/AKfycbxN63IDONgYTEnid0NuIyVF5zLPV9X6letPjb3y2rHJP3vUfcDhLf2YBFSB9Lqg3rGB/exec`

### LINE設定
- Webhook URL: `https://raden-zeta.vercel.app/api/webhook`
- Webhook enabled: Yes
- 既読表示: メッセージは既読になる（Webhookは届いている）

---

この問題の根本原因を特定し、解決策を提示してください。
