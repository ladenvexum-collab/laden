# Vercelログイン トラブルシューティング

## ログイン方法

Vercelには2つのログイン方法があります：

### 方法1: Webブラウザでログイン（推奨）

1. **Vercelにアクセス**
   ```
   https://vercel.com/login
   ```

2. **ログイン方法を選択**
   - **GitHubアカウントでログイン**（推奨）
   - **Emailでログイン**
   - **Googleアカウントでログイン**

3. **認証を完了**
   - GitHubの場合：GitHubの認証画面で「Authorize Vercel」をクリック

### 方法2: コマンドラインでログイン

```bash
vercel login
```

ブラウザが自動的に開き、認証画面が表示されます。

---

## よくある問題と解決方法

### 問題1: 「GitHubアカウントでログイン」をクリックしても何も起こらない

**原因:**
- ポップアップブロッカーが有効
- ブラウザのセキュリティ設定
- JavaScriptが無効

**解決方法:**
1. ポップアップブロッカーを無効にする
2. 別のブラウザで試す（Chrome、Firefox、Edgeなど）
3. シークレット/プライベートモードで試す
4. ブラウザのキャッシュとCookieをクリア
5. 直接GitHub認証URLにアクセス：
   ```
   https://vercel.com/api/auth/github
   ```

---

### 問題2: 「Invalid credentials」エラー

**原因:**
- パスワードが間違っている
- アカウントが存在しない
- メールアドレスが未確認

**解決方法:**
1. パスワードを確認（大文字小文字、スペル）
2. パスワードリセットを試す：
   ```
   https://vercel.com/forgot-password
   ```
3. メールアドレスが正しいか確認
4. 新規アカウントを作成：
   ```
   https://vercel.com/signup
   ```

---

### 問題3: GitHub認証で「Application authorization error」

**原因:**
- GitHubの認証が拒否された
- VercelアプリがGitHubで無効化されている

**解決方法:**
1. GitHubの設定を確認：
   - https://github.com/settings/applications
   - 「Authorized OAuth Apps」で「Vercel」を確認
   - 必要に応じて「Revoke」して再認証
2. GitHubのセキュリティ設定を確認
3. 2要素認証（2FA）が有効な場合、認証コードを入力

---

### 問題4: コマンドラインで `vercel login` が失敗する

**原因:**
- Vercel CLIがインストールされていない
- ネットワーク接続の問題
- 認証トークンの期限切れ

**解決方法:**

#### ステップ1: Vercel CLIのインストール確認
```bash
vercel --version
```

インストールされていない場合：
```bash
npm install -g vercel
```

#### ステップ2: 既存の認証をクリア
```bash
vercel logout
```

#### ステップ3: 再ログイン
```bash
vercel login
```

#### ステップ4: 認証トークンを手動で設定（上記で解決しない場合）
1. Webブラウザで https://vercel.com/account/tokens にアクセス
2. 「Create Token」をクリック
3. トークン名を入力（例: `my-dev-token`）
4. トークンをコピー
5. コマンドラインで設定：
   ```bash
   vercel login --token YOUR_TOKEN_HERE
   ```

---

### 問題5: 「Access Denied」または「Permission Denied」

**原因:**
- アカウントにプロジェクトへのアクセス権限がない
- 組織のメンバーシップが無効

**解決方法:**
1. プロジェクトの所有者に連絡してアクセス権限を要求
2. 組織のメンバーシップを確認：
   - https://vercel.com/teams
   - 組織の設定を確認
3. 個人アカウントでプロジェクトを作成し直す

---

### 問題6: ログインは成功するが、プロジェクトが表示されない

**原因:**
- プロジェクトが別のアカウント/組織に属している
- プロジェクトが削除された

**解決方法:**
1. 正しいアカウントでログインしているか確認
2. 組織を切り替える：
   - ダッシュボード右上のアカウント名をクリック
   - 組織を選択
3. プロジェクトを再インポート：
   - 「Add New...」→「Project」
   - GitHubリポジトリから再インポート

---

## 確認手順

### ログイン状態の確認

#### Webブラウザ
1. https://vercel.com にアクセス
2. 右上にアカウント名が表示されていればログイン済み
3. 「Log in」ボタンが表示されていれば未ログイン

#### コマンドライン
```bash
vercel whoami
```

出力例（ログイン済み）:
```
> Logged in as your-email@example.com
```

出力例（未ログイン）:
```
> Not logged in. Please run `vercel login`
```

---

## 代替手段

### 方法A: トークンベースの認証

Webブラウザでのログインができない場合：

1. **トークンを生成**
   - https://vercel.com/account/tokens にアクセス
   - 「Create Token」をクリック
   - トークン名を入力して作成
   - トークンをコピー（表示されるのは一度だけ）

2. **環境変数に設定**
   ```bash
   export VERCEL_TOKEN=your_token_here
   ```

3. **または、.vercelrc ファイルに保存**
   ```json
   {
     "token": "your_token_here"
   }
   ```

### 方法B: GitHub Actions経由

CI/CDパイプラインからVercelにデプロイする場合：

1. VercelトークンをGitHub Secretsに設定
2. GitHub Actionsワークフローで使用

---

## サポート

上記の方法で解決しない場合：

1. **Vercelコミュニティフォーラム**
   - https://github.com/vercel/vercel/discussions

2. **Vercelサポート**
   - https://vercel.com/support
   - ログイン画面の「Help」リンクから

3. **エラーメッセージを確認**
   - ブラウザの開発者ツール（F12）でコンソールエラーを確認
   - ネットワークタブでリクエストの失敗を確認

---

## チェックリスト

ログインできない場合、以下を確認してください：

- [ ] インターネット接続が正常か
- [ ] ブラウザのJavaScriptが有効か
- [ ] ポップアップブロッカーが無効か
- [ ] 別のブラウザで試したか
- [ ] ブラウザのキャッシュとCookieをクリアしたか
- [ ] 正しいURL（https://vercel.com/login）にアクセスしているか
- [ ] GitHubアカウントが正しく認証されているか（GitHubログインの場合）
- [ ] メールアドレスとパスワードが正しいか（Emailログインの場合）
- [ ] Vercel CLIが最新バージョンか（`npm update -g vercel`）

---

## 次のステップ

ログインが成功したら：

1. **プロジェクトを確認**
   - https://vercel.com/dashboard
   - 「raden-zeta」プロジェクトが表示されるか確認

2. **環境変数を設定**
   - プロジェクトの「Settings」→「Environment Variables」
   - `GAS_WEBHOOK_URL` と `LINE_CHANNEL_SECRET` を設定

3. **デプロイを確認**
   - 「Deployments」タブで最新のデプロイメントを確認

詳細は [VERCEL_ENV_SETUP.md](./VERCEL_ENV_SETUP.md) を参照してください。





