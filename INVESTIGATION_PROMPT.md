# Vercel環境変数が反映されない問題の調査依頼

## 緊急度
**高** - LINEボットが動作していない根本原因

## 問題の概要
Vercel Dashboardで環境変数 `GAS_WEBHOOK_URL` と `LINE_CHANNEL_SECRET` を設定したが、デプロイ後もVercelログに「GAS_WEBHOOK_URL not configured!」エラーが出続けている。

## 現在の状況

### 設定済みの環境変数（Vercel Dashboard）
```
変数名: GAS_WEBHOOK_URL
値: https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec
環境: Production, Preview, Development

変数名: LINE_CHANNEL_SECRET
値: [設定済み]
環境: Production, Preview, Development
```

### 現在のエラー（Vercelログ）
```
GAS_WEBHOOK_URL not configured!
```

このエラーは api/webhook.js の以下のコードで出力されている：
```javascript
if (!GAS_WEBHOOK_URL) {
  console.error('GAS_WEBHOOK_URL not configured!');
}
```

### 設定手順
1. https://vercel.com にログイン
2. プロジェクト「raden-zeta」を開く
3. Settings → Environment Variables
4. 「Add New」で2つの環境変数を追加
5. 各変数でProduction, Preview, Development全てにチェック
6. 保存

### 設定後の確認事項
- ✅ Vercel Dashboardの Environment Variables 画面に2つの変数が表示されている
- ✅ 各変数に「Production, Preview, Development」と表示されている
- ❌ しかし実際の関数実行時には `process.env.GAS_WEBHOOK_URL` が undefined

## システム構成

### プロジェクト構造
```
リポジトリルート: C:\Users\kasyu\
├── api/
│   └── webhook.js          ← Vercel Serverless Function
├── vercel.json
├── DEV/
│   └── ラデン/
│       ├── gas-project/
│       └── その他ファイル
└── [その他多数のユーザーディレクトリ]
```

### Gitリポジトリ情報
- リポジトリ: `syun1077/raden`
- ブランチ: `main`
- リモート: `https://github.com/syun1077/raden.git`
- 最新コミット: `3625987 Fix: 生のリクエストボディで署名検証を実装（LINE署名検証エラー修正）`

### Vercel設定
- プロジェクト名: `raden-zeta`
- URL: `https://raden-zeta.vercel.app`
- フレームワーク: Other
- ルートディレクトリ: （設定なし・デフォルト）
- ビルドコマンド: （なし）
- 出力ディレクトリ: （なし）

### vercel.json の内容
```json
{
  "functions": {
    "api/webhook.js": {
      "memory": 1024,
      "maxDuration": 10
    }
  }
}
```

### api/webhook.js の関連コード

**環境変数の読み込み部分:**
```javascript
// ファイルの先頭
const crypto = require('crypto');

// 環境変数から設定を取得
const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const GAS_WEBHOOK_URL = process.env.GAS_WEBHOOK_URL;
```

**エラー出力部分:**
```javascript
module.exports = async (req, res) => {
  // ... 処理 ...

  if (events.length > 0 && GAS_WEBHOOK_URL) {
    console.log('Forwarding to GAS:', GAS_WEBHOOK_URL);
    // GASへ転送
  } else {
    if (!GAS_WEBHOOK_URL) {
      console.error('GAS_WEBHOOK_URL not configured!');  // ← ここでエラー
    } else {
      console.log('No events to forward (verification request or empty events)');
    }
  }
}
```

**デバッグログ部分:**
```javascript
if (CHANNEL_SECRET) {
  console.log('CHANNEL_SECRET configured: Yes (length:', CHANNEL_SECRET.length, ')');
} else {
  console.error('CHANNEL_SECRET configured: No');
}
```

## 実際のログ出力（予想）
```
Received webhook request
Method: POST
Headers: {...}
Raw body length: XXX
Signature present: true
Body preview: {...}
CHANNEL_SECRET configured: No または Yes (length: XX)  ← どちらが出ているか不明
✓ Signature verified successfully または Invalid signature
Events count: X
GAS_WEBHOOK_URL not configured!  ← 必ず出ている
```

## 疑問点

### 1. リポジトリルートの問題
Gitリポジトリのルートが `C:\Users\kasyu\` （ユーザーホームディレクトリ）になっている。
通常のプロジェクト構造ではない。

**可能性のある問題:**
- Vercelがプロジェクトルートを正しく認識していない？
- `api/webhook.js` のパスが間違っている？
- vercel.json の位置が正しくない？

**確認すべき点:**
- Vercel Dashboardの「Settings → General」で「Root Directory」が空欄か？
- それとも何か設定されているか？

### 2. デプロイメントの問題
環境変数を設定した後、適切に再デプロイされているか？

**確認すべき点:**
- 環境変数追加後、自動デプロイが実行されたか？
- デプロイログに「Building...」などが表示されたか？
- それとも「No changes detected」などで再ビルドされていない？

### 3. 環境変数のスコープ問題
Production/Preview/Development の選択が正しく反映されているか？

**確認すべき点:**
- 実際にアクセスしているURL（https://raden-zeta.vercel.app）はProductionか？
- それともPreview環境か？
- Vercel Dashboardの「Deployments」で最新のデプロイメントの環境は？

### 4. 環境変数名の問題
特殊文字や空白が含まれていないか？

**確認すべき点:**
- 環境変数名が正確に `GAS_WEBHOOK_URL` か？（前後に空白なし）
- 大文字小文字が正確か？
- 値にも不要な空白が含まれていないか？

## 過去の経緯

### 以前の構成（動かなかった）
```
DEV/ラデン/api/webhook.js
DEV/ラデン/vercel.json
```
→ 404エラーが発生

### 修正後の構成（現在）
```
api/webhook.js          ← リポジトリルート直下
vercel.json            ← リポジトリルート直下
```
→ 404は解消、環境変数が読み込めない問題が発生

### Git操作履歴
```bash
# コミット 6d818df で実行
git mv "DEV/ラデン/api/webhook.js" api/webhook.js
git mv "DEV/ラデン/vercel.json" vercel.json
git commit -m "Fix: api/とvercel.jsonをリポジトリルートに移動（404エラー解決）"
git push origin main
```

## 試すべき解決策

### 解決策1: 明示的な再デプロイ
環境変数設定後、手動で再デプロイを強制する。

**Vercel Dashboard操作:**
1. Deployments タブを開く
2. 最新のデプロイメントの「...」メニュー
3. 「Redeploy」をクリック
4. 「Redeploy」を確認

### 解決策2: vercel.json に環境変数を追加
vercel.json に env セクションを追加して、環境変数を明示的に宣言する。

```json
{
  "functions": {
    "api/webhook.js": {
      "memory": 1024,
      "maxDuration": 10
    }
  },
  "env": {
    "GAS_WEBHOOK_URL": "@gas_webhook_url",
    "LINE_CHANNEL_SECRET": "@line_channel_secret"
  }
}
```

### 解決策3: .env ファイルの作成
プロジェクトルートに `.env` ファイルを作成。

**注意:** `.env` ファイルに秘密情報を書くのはセキュリティリスク。
Gitにコミットしないよう `.gitignore` に追加必須。

### 解決策4: Root Directory の設定
Vercel Dashboard で Root Directory を明示的に設定。

**手順:**
1. Settings → General
2. Root Directory に「.」を設定（または空欄）
3. 保存して再デプロイ

### 解決策5: プロジェクトの再接続
Vercelプロジェクトを削除して再作成。

**手順:**
1. Vercel Dashboardでプロジェクトを削除
2. GitHub連携で再度プロジェクトをインポート
3. 環境変数を設定
4. デプロイ

### 解決策6: CLI経由で環境変数を設定
Dashboardではなく、vercel CLI で環境変数を設定。

**前提条件:**
- vercel CLIがインストールされている
- vercel login でログイン済み

**コマンド:**
```bash
cd /c/Users/kasyu
vercel env add GAS_WEBHOOK_URL production
# 値を入力
vercel env add LINE_CHANNEL_SECRET production
# 値を入力
vercel --prod
```

## 調査が必要な情報

### Vercel Dashboard で確認してほしいこと

1. **Settings → General**
   - Root Directory: （何が設定されているか？）
   - Framework Preset: （何が選択されているか？）

2. **Settings → Environment Variables**
   - `GAS_WEBHOOK_URL` の値が正確に表示されているか？
   - 環境が「Production, Preview, Development」と表示されているか？

3. **Deployments → 最新のデプロイメント**
   - Status: （Ready か？）
   - Environment: （Production か？）
   - Source: （main ブランチか？）
   - Commit: （3625987 か？）

4. **Deployments → 最新のデプロイメント → Functions**
   - `/api/webhook` が表示されているか？
   - クリックしてログを確認
   - 「GAS_WEBHOOK_URL not configured!」が出ているか？

5. **Deployments → 最新のデプロイメント → Build Logs**
   - ビルドが成功しているか？
   - 「No changes detected」などが出ていないか？

### ローカルで確認してほしいこと

1. **git status の出力**
   ```bash
   cd /c/Users/kasyu
   git status
   ```
   - api/webhook.js と vercel.json がリポジトリルート直下にあるか？

2. **ファイルの存在確認**
   ```bash
   ls -la /c/Users/kasyu/api/
   ls -la /c/Users/kasyu/vercel.json
   ```

3. **GitHub上のファイル確認**
   - https://github.com/syun1077/raden/blob/main/api/webhook.js
   - https://github.com/syun1077/raden/blob/main/vercel.json
   - これらのファイルがリポジトリルートに存在するか？

### 確認してほしいログ

1. **Vercel Function ログ**
   - Deployments → 最新 → Functions → api/webhook → View Logs
   - 実際の環境変数の値が見えるか？（セキュリティ上マスクされているかも）

2. **Vercel Build ログ**
   - 環境変数が認識されているかのメッセージ

## 期待される動作

### 正常に動作している場合のログ
```
Received webhook request
Method: POST
Headers: {...}
Raw body length: XXX
Signature present: true
Body preview: {...}
CHANNEL_SECRET configured: Yes (length: XX)  ← これが出るべき
✓ Signature verified successfully
Events count: 1
Forwarding to GAS: https://script.google.com/.../exec  ← これが出るべき
GAS response status: 200
GAS response body: {"status":"ok"}
```

### 現在のログ（異常）
```
Received webhook request
...
GAS_WEBHOOK_URL not configured!  ← これが出ている
```

## 類似問題の事例

### Stack Overflow / GitHub Issues で調べるキーワード
- "vercel environment variables not working"
- "vercel env vars not loaded in serverless function"
- "process.env undefined vercel"
- "vercel.json environment variables"
- "vercel api routes env variables"

### Vercel公式ドキュメント
- https://vercel.com/docs/environment-variables
- https://vercel.com/docs/functions/serverless-functions/runtimes/node-js

## 質問

1. **環境変数が関数で読み込めない最も一般的な原因は何か？**
2. **Vercel Dashboardでの設定が反映されるまでの時間は？即座か？数分かかるか？**
3. **Root Directoryの設定がユーザーホームディレクトリの場合、特別な設定が必要か？**
4. **環境変数を設定した後、必ず手動で再デプロイが必要か？自動再デプロイされるか？**
5. **vercel.json の "functions" 設定と環境変数の関係は？**
6. **Git リポジトリのルートがユーザーホームディレクトリという構成は問題ないか？**

## ゴール

**LINEボットが応答するようにすること。**

そのためには、Vercel Serverless Function (api/webhook.js) で `process.env.GAS_WEBHOOK_URL` が正しく読み込まれ、GASへのリクエスト転送が実行される必要がある。

## 優先度の高い調査項目

1. **最優先:** 環境変数設定後、再デプロイが実行されたか確認
2. **高:** Vercel Dashboard の Root Directory 設定確認
3. **高:** 実際のデプロイメント環境（Production/Preview）確認
4. **中:** vercel.json の設定が正しいか確認
5. **中:** CLI経由での環境変数設定を試す

## 添付すべき情報（もしあれば）

- Vercel Dashboardのスクリーンショット（Environment Variables画面）
- Vercel Dashboardのスクリーンショット（Settings → General画面）
- Vercel Function ログの全文
- Vercel Build ログの全文

---

以上の情報をもとに、なぜ環境変数が関数で読み込めないのか、原因と解決策を提示してください。
