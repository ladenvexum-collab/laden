# VercelログからGASログを確認する方法

## 📍 確認手順

### ステップ1: Vercel Dashboardにアクセス
1. https://vercel.com/dashboard にアクセス
2. 「raden-zeta」プロジェクトをクリック

### ステップ2: ログを開く
1. 上部の「Logs」タブをクリック
2. 最新のログを確認

### ステップ3: GASのログを探す

ログの中で以下の行を探してください:

```
GAS response body: {"status":"ok","logs":[...]}
```

または

```
GAS response body: {"status":"error","logs":[...],"error":"..."}
```

### ステップ4: JSONを展開して確認

`GAS response body` の内容をコピーして、JSONビューアーで確認するか、以下のように確認してください:

1. ログ行をクリックして展開
2. `logs` 配列の中身を確認

## 🔍 確認すべき項目

### ✅ 正常な場合のログ例

```json
{
  "status": "ok",
  "logs": [
    "=== doPost START at 2025-11-18T10:00:00.000Z ===",
    "Has postData: true",
    "Raw body length: 1234",
    "Events count: 1",
    "Event 0 type: message",
    "Event 0 message type: text",
    "Event 0 text: ななほ 11/21 21-LAST",
    "  handleEvent called for type: message",
    "    handleTextMessage called",
    "    Checking environment variables...",
    "    GEMINI_API_KEY: SET",
    "    CHANNEL_ACCESS_TOKEN: SET",
    "    SPREADSHEET_ID: SET",
    "    Calling Gemini API...",
    "    Extracted items count: 1",
    "    Sending confirmation message...",
    "      Reply response code: 200",
    "    Confirmation message sent",
    "=== doPost END - SUCCESS ==="
  ]
}
```

### ❌ 問題がある場合のログ例

#### パターン1: 設定値が保存されていない
```json
{
  "status": "ok",
  "logs": [
    "...",
    "    GEMINI_API_KEY: NOT SET",
    "    CHANNEL_ACCESS_TOKEN: NOT SET",
    "..."
  ]
}
```

#### パターン2: エラーが発生している
```json
{
  "status": "error",
  "logs": [
    "...",
    "    ERROR in handleTextMessage: 設定値が見つかりません: GEMINI_API_KEY",
    "..."
  ],
  "error": "設定値が見つかりません: GEMINI_API_KEY"
}
```

#### パターン3: LINE APIへの送信が失敗
```json
{
  "status": "ok",
  "logs": [
    "...",
    "      Reply response code: 401",
    "      Reply response error: ...",
    "..."
  ]
}
```

## 🐛 トラブルシューティング

### 問題1: 「GAS response body」が表示されない

**原因:** GASへの転送が失敗している、またはイベントが0件

**確認事項:**
- Vercelログに「Events count: 0」と表示されていないか
- Vercelログに「Error forwarding to GAS」と表示されていないか
- Vercelログに「Forwarding to GAS」と表示されているか

### 問題2: 「GAS response status: 500」と表示される

**原因:** GAS側でエラーが発生している

**確認事項:**
- `GAS response body` の内容を確認
- エラーメッセージを確認
- GASの設定値が正しく保存されているか確認

### 問題3: ログが長すぎて見切れる

**解決方法:**
- ログをコピーしてテキストエディタに貼り付け
- JSONビューアーで確認
- スプレッドシートの「ログ」シートで確認

## 📋 チェックリスト

Vercelログで以下を確認してください:

- [ ] 「Events count: 1」と表示されている
- [ ] 「Forwarding to GAS」と表示されている
- [ ] 「GAS response status: 200」と表示されている
- [ ] 「GAS response body」にJSONが含まれている
- [ ] `logs` 配列にログが含まれている
- [ ] 「GEMINI_API_KEY: SET」と表示されている
- [ ] 「CHANNEL_ACCESS_TOKEN: SET」と表示されている
- [ ] 「Reply response code: 200」と表示されている

## 💡 ヒント

- ログは時系列順に表示されます
- エラーがある場合は、エラーメッセージの前後のログを確認してください
- `NOT SET` と表示されている項目があれば、設定値が保存されていません


