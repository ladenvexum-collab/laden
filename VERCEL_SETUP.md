# Vercelで簡単デプロイ（3ステップ）

## ステップ1: GitHubにpush ✓

すでに完了しています！

## ステップ2: Vercelでデプロイ（5分で完了）

### 1. Vercelにアクセス
https://vercel.com/signup

**GitHubアカウントでログイン**をクリック

### 2. プロジェクトをインポート
1. **「Add New...」** → **「Project」**をクリック
2. GitHubリポジトリ一覧から **`raden`** を選択
3. **「Import」**をクリック

### 3. 環境変数を設定
**Environment Variables**セクションで以下を追加：

| Key | Value |
|-----|-------|
| `LINE_CHANNEL_SECRET` | あなたのLINE Channel Secret |
| `GAS_WEBHOOK_URL` | `https://script.google.com/macros/s/AKfycbz7mb8mVVtWSoQfuuEywEaRNCpPFHS9KlvKpLIfQxDb4K35Mivc5M2a0rqsHJc6sx1e/exec` |

### 4. デプロイ
**「Deploy」**ボタンをクリック → 1-2分で完了！

## ステップ3: Webhook URLを取得

デプロイ完了後、画面に表示される**「Domains」**のURLをコピー:
```
https://your-project.vercel.app/api/webhook
```

このURLをLINE Developers ConsoleのWebhook URLに設定してください。

---

## トラブルシューティング

### デプロイエラーが出た場合
- vercel.jsonの設定を確認
- 環境変数が正しく設定されているか確認

### Webhook検証が失敗する場合
- `LINE_CHANNEL_SECRET`が正しいか確認
- URLの最後に`/api/webhook`が付いているか確認

---

## 完成！

これで302エラーは解決され、LINEボットが正常に動作します 🎉
