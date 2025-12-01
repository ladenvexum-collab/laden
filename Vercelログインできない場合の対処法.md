# Vercelログインできない場合の対処法

## 🔍 問題の原因

Vercel CLIでログインしようとすると、以下のエラーが発生する場合があります：
```
Error: しゅん @ vercel ... is not a legal HTTP header value
```

これは、ユーザー名に日本語が含まれている場合に発生する既知の問題です。

## ✅ 解決方法: ブラウザでログイン（推奨）

Vercel CLIを使わず、ブラウザからVercel Dashboardで直接操作できます。

### ステップ1: Vercel Dashboardにアクセス

1. **ブラウザで以下にアクセス:**
   ```
   https://vercel.com/login
   ```

2. **ログイン方法を選択:**
   - **GitHubアカウントでログイン**（推奨）
   - **Emailでログイン**
   - **Googleアカウントでログイン**

3. **認証を完了**
   - GitHubの場合：GitHubの認証画面で「Authorize Vercel」をクリック

### ステップ2: プロジェクトを確認

1. **ダッシュボードにアクセス:**
   ```
   https://vercel.com/dashboard
   ```

2. **「raden-zeta」プロジェクトが存在するか確認**

### ステップ3: プロジェクトが存在しない場合

**新規プロジェクトとして作成:**

1. **「Add New...」→「Project」をクリック**

2. **GitHubリポジトリを選択:**
   - リポジトリ一覧から `raden` を選択
   - または「Import Git Repository」でリポジトリを検索

3. **プロジェクト設定:**
   - **Project Name**: `raden-zeta`
   - **Framework Preset**: そのまま（自動検出）
   - **Root Directory**: `./`（そのまま）

4. **環境変数を設定:**
   - **Environment Variables**セクションで以下を追加:
     - `GAS_WEBHOOK_URL`: `https://script.google.com/macros/s/AKfycbx31ax_8vLJ-AQhrmheSUyPraGYLTupNqC-0xshClpqd6bpuIx9M5FZIPtJplUmdFo/exec`
     - `LINE_CHANNEL_SECRET`: `d339f155ebc1a0faae2f8331d987a28f`
   - **Environment**: Production, Preview, Development（全部チェック）

5. **「Deploy」ボタンをクリック**

### ステップ4: デプロイ完了を待つ

1. **デプロイメントの状態を確認:**
   - 「Building...」→「Ready」になるまで1-2分待つ

2. **デプロイ完了後、URLを確認:**
   - 画面に表示されるURL: `https://raden-zeta.vercel.app`
   - Webhook URL: `https://raden-zeta.vercel.app/api/webhook`

### ステップ5: LINE Developers ConsoleでWebhook URLを設定

1. **LINE Developers Consoleにアクセス:**
   ```
   https://developers.line.biz/console/
   ```

2. **あなたのチャネルを選択**

3. **「Messaging API」タブを開く**

4. **「Webhook URL」に以下を設定:**
   ```
   https://raden-zeta.vercel.app/api/webhook
   ```

5. **「検証」ボタンをクリック**
   - 「成功」と表示されればOK

6. **「Webhookの利用」を「利用する」に設定**

7. **「応答メッセージ」を「利用しない」に設定**

8. **「チャット」を「利用しない」に設定**

## 🔧 代替方法: トークンベースの認証

CLIを使いたい場合、トークンベースの認証を使用できます。

### ステップ1: トークンを生成

1. **ブラウザで以下にアクセス:**
   ```
   https://vercel.com/account/tokens
   ```

2. **「Create Token」をクリック**

3. **トークン名を入力**（例: `raden-bot-token`）

4. **トークンをコピー**（表示されるのは一度だけ！）

### ステップ2: 環境変数に設定

PowerShellで実行:
```powershell
$env:VERCEL_TOKEN="your_token_here"
```

### ステップ3: コマンドを実行

```powershell
vercel --token $env:VERCEL_TOKEN ls
```

## 📋 確認チェックリスト

ブラウザでログイン後、以下を確認してください:

- [ ] Vercel Dashboardにアクセスできる
- [ ] 「raden-zeta」プロジェクトが存在する（または作成した）
- [ ] 最新のデプロイメントが「Ready」になっている
- [ ] 環境変数が設定されている
- [ ] Webhook URLが正しく動作している

## 🐛 トラブルシューティング

### 問題1: GitHubアカウントでログインできない

**解決方法:**
- 別のログイン方法を試す（Email、Google）
- GitHubの認証設定を確認

### 問題2: プロジェクトが見つからない

**解決方法:**
- 新規プロジェクトとして作成
- 別のアカウントで作成された可能性がある

### 問題3: デプロイメントが失敗する

**確認事項:**
- `api/webhook.js` が存在するか
- `package.json` が正しいか
- 環境変数が正しく設定されているか

## 📞 次のステップ

1. ブラウザでVercel Dashboardにログイン
2. プロジェクトを確認または作成
3. 環境変数を設定
4. デプロイを実行
5. LINE Developers ConsoleでWebhook URLを設定

詳細は [VERCEL_SETUP.md](./VERCEL_SETUP.md) を参照してください。


