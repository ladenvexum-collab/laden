# LINE Webhook Proxy for GAS

Google Apps ScriptのWebhook 302リダイレクト問題を解決するためのCloud Functions プロキシ

## 問題

- GASのWebアプリはPOSTリクエストに対して302リダイレクトを返す
- LINE WebhookはリダイレクトをLINE追従せず、エラーとなる

## 解決策

Cloud Functionsでプロキシを立て、LINEからのWebhookを受けてGASに転送する。

## セットアップ

### 1. Google Cloud プロジェクトの準備

```bash
# Google Cloud SDKがインストールされていることを確認
gcloud --version

# プロジェクトを選択
gcloud config set project YOUR_PROJECT_ID

# Cloud Functions APIを有効化
gcloud services enable cloudfunctions.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

### 2. 環境変数の設定

```bash
cd functions
cp .env.example .env
# .env ファイルを編集して実際の値を設定
```

### 3. デプロイ

```bash
# 環境変数を設定してデプロイ
gcloud functions deploy lineWebhook \
  --gen2 \
  --runtime=nodejs20 \
  --region=asia-northeast1 \
  --source=. \
  --entry-point=lineWebhook \
  --trigger-http \
  --allow-unauthenticated \
  --set-env-vars LINE_CHANNEL_SECRET=your_secret,GAS_WEBHOOK_URL=your_gas_url
```

### 4. Webhook URLを取得

デプロイ完了後、表示されるURLをLINE Developers ConsoleのWebhook URLに設定:

```
https://REGION-PROJECT_ID.cloudfunctions.net/lineWebhook
```

## ローカルテスト

```bash
npm start
# http://localhost:8080 でテスト可能
```

## アーキテクチャ

```
LINE Platform
    ↓ POST (Webhook)
Cloud Functions (このプロキシ)
    ↓ 即座に 200 OK を返す
    ↓ バックグラウンドで転送
Google Apps Script
    ↓ シフト登録処理
    ↓ LINE Reply API
LINE Platform
```

## 利点

- 302リダイレクトエラーを回避
- 3秒タイムアウトを回避（即座に200を返す）
- GASの処理を非同期実行
- 無料枠で十分運用可能
