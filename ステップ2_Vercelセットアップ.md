# ステップ2: Vercelプロジェクトの作成と環境変数の設定

## 📋 このステップでやること

1. Vercel Dashboardにログイン
2. プロジェクトを作成
3. 環境変数を設定
4. デプロイを実行
5. Webhook URLを取得

---

## ステップ2.1: Vercel Dashboardにログイン

1. **ブラウザで以下にアクセス:**
   ```
   https://vercel.com/login
   ```

2. **ログイン方法を選択:**
   - **GitHubアカウントでログイン**（推奨）
   - **Emailでログイン**
   - **Googleアカウントでログイン**

3. **ログイン完了後、ダッシュボードにアクセス:**
   ```
   https://vercel.com/dashboard
   ```

---

## ステップ2.2: プロジェクトを作成

### 2.2.1 新規プロジェクトの作成

1. **「Add New...」→「Project」をクリック**

2. **GitHubリポジトリを選択:**
   - リポジトリ一覧から `raden` を選択
   - または「Import Git Repository」でリポジトリを検索
   - リポジトリが見つからない場合は、GitHubにプッシュしてください

3. **プロジェクト設定:**
   - **Project Name**: `raden-zeta`
   - **Framework Preset**: そのまま（自動検出）
   - **Root Directory**: `./`（そのまま）
   - **Build and Output Settings**: そのまま（変更不要）

### 2.2.2 環境変数の設定

**重要:** デプロイ前に環境変数を設定してください。

**Environment Variables**セクションで以下を追加:

#### 変数1: GAS_WEBHOOK_URL

1. **「Add」ボタンをクリック**
2. **Name**: `GAS_WEBHOOK_URL`
3. **Value**: 
   ```
   https://script.google.com/macros/s/AKfycbx31ax_8vLJ-AQhrmheSUyPraGYLTupNqC-0xshClpqd6bpuIx9M5FZIPtJplUmdFo/exec
   ```
   （CONFIG.mdに記載されているGASのWebアプリURL）
4. **Environment**: 
   - ✅ Production
   - ✅ Preview
   - ✅ Development
   （全部チェック）
5. **「Save」をクリック**

#### 変数2: LINE_CHANNEL_SECRET

1. **「Add」ボタンをクリック**
2. **Name**: `LINE_CHANNEL_SECRET`
3. **Value**: 
   ```
   d339f155ebc1a0faae2f8331d987a28f
   ```
   （CONFIG.mdに記載されている値）
4. **Environment**: 
   - ✅ Production
   - ✅ Preview
   - ✅ Development
   （全部チェック）
5. **「Save」をクリック**

### 2.2.3 デプロイの実行

1. **「Deploy」ボタンをクリック**
2. デプロイが開始されます（1-2分かかります）

---

## ステップ2.3: デプロイ完了を待つ

1. **デプロイメントの状態を確認:**
   - 「Building...」→「Ready」になるまで待つ
   - 通常1-2分で完了します

2. **デプロイ完了後、URLを確認:**
   - 画面に表示されるURLをコピー
   - 例: `https://raden-zeta.vercel.app`
   - **Webhook URL**: `https://raden-zeta.vercel.app/api/webhook`

3. **Webhook URLをテスト:**
   - ブラウザで以下にアクセス:
     ```
     https://raden-zeta.vercel.app/api/webhook
     ```
   - GETリクエストの場合は405エラーが返ってくるはずです（正常）

---

## ステップ2.4: 環境変数の確認

デプロイ後、環境変数が正しく設定されているか確認してください。

1. **プロジェクトの「Settings」タブを開く**
2. **「Environment Variables」を確認**
3. 以下が設定されているか確認:
   - ✅ `GAS_WEBHOOK_URL`
   - ✅ `LINE_CHANNEL_SECRET`

---

## ✅ ステップ2の完了確認

以下の項目を確認してください:

- [ ] Vercel Dashboardにログインできた
- [ ] 「raden-zeta」プロジェクトが作成された
- [ ] 環境変数 `GAS_WEBHOOK_URL` が設定された
- [ ] 環境変数 `LINE_CHANNEL_SECRET` が設定された
- [ ] デプロイメントが「Ready」になった
- [ ] Webhook URLが取得できた: `https://raden-zeta.vercel.app/api/webhook`

---

## 🐛 トラブルシューティング

### 問題1: リポジトリが見つからない

**解決方法:**
1. GitHubにリポジトリが存在するか確認
2. VercelとGitHubの連携を確認
3. 必要に応じて、GitHubにリポジトリをプッシュ

### 問題2: デプロイメントが失敗する

**確認事項:**
- `api/webhook.js` が存在するか
- `package.json` が正しいか
- 環境変数が正しく設定されているか

**解決方法:**
1. エラーメッセージを確認
2. 「Deployments」タブでエラーログを確認
3. 必要に応じて、環境変数を再設定して再デプロイ

### 問題3: Webhook URLにアクセスできない

**確認事項:**
- デプロイメントが「Ready」になっているか
- URLが正しいか: `https://raden-zeta.vercel.app/api/webhook`

**解決方法:**
1. デプロイメントの状態を確認
2. 数分待ってから再度アクセス
3. 必要に応じて、再デプロイを実行

---

## 📞 次のステップ

ステップ2が完了したら、**ステップ3: LINE Developers ConsoleでWebhook URLを設定** に進んでください。

Webhook URLを取得したら、そのURLを次のステップで使用します。


