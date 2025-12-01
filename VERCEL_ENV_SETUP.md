# Vercel環境変数設定手順

## 必要な情報

### 1. GAS_WEBHOOK_URL
```
https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec
```

### 2. LINE_CHANNEL_SECRET
LINE Developersから取得してください：
1. https://developers.line.biz/console/ を開く
2. あなたのプロバイダーを選択
3. Channel を選択
4. "Basic settings" タブ
5. "Channel secret" をコピー

---

## 方法A: Vercel Dashboard（簡単・推奨）

### ステップ1: Vercelにログイン
https://vercel.com/login

### ステップ2: プロジェクトを開く
- ダッシュボードから「raden-zeta」プロジェクトをクリック

### ステップ3: Settingsを開く
- 上部の「Settings」タブをクリック

### ステップ4: Environment Variablesを開く
- 左サイドバーの「Environment Variables」をクリック

### ステップ5: 変数を追加

#### 変数1: GAS_WEBHOOK_URL
1. 「Add New」ボタンをクリック
2. **Name**: `GAS_WEBHOOK_URL`
3. **Value**:
   ```
   https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec
   ```
4. **Environment**: Production, Preview, Development（全部チェック）
5. 「Save」をクリック

#### 変数2: LINE_CHANNEL_SECRET
1. 「Add New」ボタンをクリック
2. **Name**: `LINE_CHANNEL_SECRET`
3. **Value**: （LINE Developersからコピーした値）
4. **Environment**: Production, Preview, Development（全部チェック）
5. 「Save」をクリック

### ステップ6: 再デプロイ
環境変数を追加すると、Vercelが自動的に再デプロイを開始します。
または、「Deployments」タブから最新のデプロイメントの「...」メニューから「Redeploy」を選択。

---

## 方法B: コマンドライン（CLI）

### 前提条件
Vercel CLIがインストールされていること（インストール済み）

### ステップ1: プロジェクトディレクトリに移動
```bash
cd C:\Users\kasyu
```

### ステップ2: Vercelにログイン
```bash
vercel login
```

### ステップ3: GAS_WEBHOOK_URLを追加
```bash
vercel env add GAS_WEBHOOK_URL
```
- 環境を選択: `Production`, `Preview`, `Development` (aキーで全選択)
- 値を入力:
  ```
  https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec
  ```

### ステップ4: LINE_CHANNEL_SECRETを追加
```bash
vercel env add LINE_CHANNEL_SECRET
```
- 環境を選択: `Production`, `Preview`, `Development` (aキーで全選択)
- 値を入力: （LINE Developersから取得したChannel Secret）

### ステップ5: 再デプロイ
```bash
vercel --prod
```

---

## 確認方法

### 1. 環境変数が設定されたか確認
```bash
vercel env ls
```

出力例:
```
GAS_WEBHOOK_URL    Production, Preview, Development
LINE_CHANNEL_SECRET Production, Preview, Development
```

### 2. デプロイメントログを確認
```bash
vercel logs https://raden-zeta.vercel.app --follow
```

### 3. LINEでテスト
LINEでメッセージを送信して、ボットが応答するか確認

---

## トラブルシューティング

### エラー: "GAS_WEBHOOK_URL not configured!"
→ 環境変数が設定されていません。上記の手順を実行してください。

### エラー: "Invalid signature"
→ LINE_CHANNEL_SECRETが間違っています。LINE Developersで正しい値を確認してください。

### メッセージを送っても応答がない
1. Vercelログを確認: `vercel logs https://raden-zeta.vercel.app --follow`
2. GASログを確認: Google Apps Scriptエディタの「実行」タブ
3. LINE Webhook設定を確認: LINE Developers Console

---

## なぜVercelに設定するのか？

### システムの流れ
```
LINE Platform
  ↓ (Webhookリクエスト)
Vercel (api/webhook.js) ← ここで環境変数が必要
  ↓ (GASへ転送)
Google Apps Script
  ↓ (Gemini API呼び出し)
Gemini API
  ↓ (応答)
Google Apps Script
  ↓ (LINE Messaging API)
LINE Platform
  ↓ (返信)
ユーザー
```

**Vercelのapi/webhook.jsが:**
1. LINEからのリクエストを受け取る
2. 署名を検証する
3. **GAS_WEBHOOK_URL**を使ってGASに転送 ← この値が必要
4. **LINE_CHANNEL_SECRET**で署名検証 ← この値が必要

**GASには別の設定が必要:**
- CHANNEL_SECRET（すでに設定済み）
- CHANNEL_ACCESS_TOKEN（すでに設定済み）
- GEMINI_API_KEY（すでに設定済み）
- SPREADSHEET_ID（すでに設定済み）

---

## 次のステップ

1. ✅ 上記の手順でVercelに環境変数を設定
2. ✅ 再デプロイを待つ（1-2分）
3. ✅ LINEでメッセージを送信してテスト
4. ✅ 応答が来ることを確認

環境変数設定後は、すぐにボットが動作するはずです。
