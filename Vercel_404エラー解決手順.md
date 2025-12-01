# Vercel 404エラー解決手順

## エラーの意味

```
404: NOT_FOUND
Code: DEPLOYMENT_NOT_FOUND
```

このエラーは、Vercelのデプロイメントが見つからないことを意味します。

## 🔍 確認すべきポイント

### 1. Vercelプロジェクトが存在するか確認

**手順:**
1. https://vercel.com/dashboard にアクセス
2. ログインしているか確認
3. 「raden-zeta」というプロジェクトが存在するか確認

**プロジェクトが存在しない場合:**
- プロジェクトが削除された
- 別のアカウントで作成された
- プロジェクト名が間違っている

### 2. デプロイメントが存在するか確認

**手順:**
1. Vercel Dashboardで「raden-zeta」プロジェクトを開く
2. 「Deployments」タブを開く
3. デプロイメントが存在するか確認

**デプロイメントが存在しない場合:**
- 初回デプロイがまだ行われていない
- デプロイメントが削除された

### 3. プロジェクト名を確認

**確認事項:**
- プロジェクト名が「raden-zeta」で正しいか
- URLが `https://raden-zeta.vercel.app` で正しいか

## 🔧 解決方法

### 方法1: Vercel CLIで再デプロイ（推奨）

**手順:**
1. プロジェクトディレクトリに移動
   ```bash
   cd C:\Users\kasyu\DEV\ラデン
   ```

2. Vercel CLIでログイン
   ```bash
   vercel login
   ```

3. プロジェクトをリンク（既存プロジェクトの場合）
   ```bash
   vercel link
   ```
   - プロジェクト名を選択: `raden-zeta`
   - または、新規プロジェクトとして作成

4. デプロイ
   ```bash
   vercel --prod
   ```

### 方法2: Vercel Dashboardから再デプロイ

**手順:**
1. https://vercel.com/dashboard にアクセス
2. 「raden-zeta」プロジェクトを開く
3. 「Settings」→「Git」を確認
   - GitHubリポジトリが接続されている場合、自動デプロイが有効
   - 接続されていない場合、手動でデプロイが必要

4. 手動でデプロイする場合:
   - 「Deployments」タブを開く
   - 「Add New...」→「Deploy」をクリック
   - または、GitHubにプッシュして自動デプロイ

### 方法3: 新規プロジェクトとして作成

**既存プロジェクトが削除された場合:**

1. Vercel CLIで新規プロジェクトを作成
   ```bash
   cd C:\Users\kasyu\DEV\ラデン
   vercel
   ```
   - プロジェクト名を入力: `raden-zeta`
   - 設定を確認

2. 本番環境にデプロイ
   ```bash
   vercel --prod
   ```

3. 環境変数を設定
   - Vercel Dashboard → Settings → Environment Variables
   - `GAS_WEBHOOK_URL` を追加
   - `LINE_CHANNEL_SECRET` を追加

4. 再デプロイ（環境変数設定後）
   ```bash
   vercel --prod
   ```

## 📋 デプロイ後の確認

### 1. デプロイメントの状態を確認

**Vercel Dashboard:**
- 「Deployments」タブで最新のデプロイメントが「Ready」になっているか確認

### 2. Webhook URLを確認

**正しいURL:**
```
https://raden-zeta.vercel.app/api/webhook
```

**テスト方法:**
ブラウザで以下にアクセス:
```
https://raden-zeta.vercel.app/api/webhook
```

GETリクエストの場合は405エラーが返ってくるはずです（正常）。

### 3. LINE Developers ConsoleでWebhook URLを設定

1. https://developers.line.biz/console/ にアクセス
2. あなたのチャネルを選択
3. 「Messaging API」タブを開く
4. 「Webhook URL」に以下を設定:
   ```
   https://raden-zeta.vercel.app/api/webhook
   ```
5. 「検証」ボタンをクリックして成功を確認

## 🐛 トラブルシューティング

### 問題1: `vercel login` が失敗する

**解決方法:**
- ブラウザでログインを試す
- 別のアカウントでログインしている可能性がある

### 問題2: プロジェクトが見つからない

**解決方法:**
- 新規プロジェクトとして作成
- プロジェクト名を確認

### 問題3: デプロイメントが失敗する

**確認事項:**
- `api/webhook.js` が存在するか
- `package.json` が正しいか
- 環境変数が設定されているか

## 📞 次のステップ

1. 上記の手順でVercelプロジェクトを確認
2. 必要に応じて再デプロイ
3. Webhook URLをLINE Developers Consoleに設定
4. メッセージを送信してテスト


