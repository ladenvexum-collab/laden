# Vercel環境変数更新手順

## 📋 更新が必要な環境変数

GASのWebアプリURLが変更されたため、Vercelの環境変数を更新する必要があります。

### 新しいGAS WebアプリURL
```
https://script.google.com/macros/s/AKfycbxTOj6Gh8Uodt1CbpPj0dkw90wjwvs0Y1vOqeH9-UNMhnXRU1JF545B5HFgTjeVTUsE/exec
```

## 🔧 更新手順

### ステップ1: Vercel Dashboardにアクセス

1. https://vercel.com/dashboard にアクセス
2. 「raden-zeta」プロジェクトを開く

### ステップ2: 環境変数を更新

1. **「Settings」タブを開く**
2. **「Environment Variables」を開く**
3. **`GAS_WEBHOOK_URL` を探す**
4. **「Edit」ボタンをクリック**
5. **Valueを以下のように更新:**
   ```
   https://script.google.com/macros/s/AKfycbxTOj6Gh8Uodt1CbpPj0dkw90wjwvs0Y1vOqeH9-UNMhnXRU1JF545B5HFgTjeVTUsE/exec
   ```
6. **「Save」をクリック**

### ステップ3: 再デプロイ

環境変数を更新した後、再デプロイが必要です。

1. **「Deployments」タブを開く**
2. **最新のデプロイメントの「...」メニューから「Redeploy」を選択**
3. **デプロイ完了を待つ（1-2分）**

または、新しいコミットをプッシュすると自動的に再デプロイされます。

## ✅ 確認方法

### 1. 環境変数が更新されたか確認

1. **「Settings」→「Environment Variables」を開く**
2. **`GAS_WEBHOOK_URL` の値を確認**
3. 新しいURLが設定されていることを確認

### 2. デプロイメントが完了したか確認

1. **「Deployments」タブを開く**
2. **最新のデプロイメントが「Ready」になっていることを確認**

### 3. Webhook URLをテスト

1. **LINE Developers Consoleにアクセス**
2. **「Messaging API」タブを開く**
3. **「Webhook URL」の「検証」ボタンをクリック**
4. **「成功」と表示されればOK**

## 📋 チェックリスト

更新後、以下を確認してください:

- [ ] Vercelの環境変数 `GAS_WEBHOOK_URL` が新しいURLに更新された
- [ ] 再デプロイが完了した
- [ ] LINE Developers ConsoleでWebhook URLの検証が成功した

## 📞 次のステップ

環境変数の更新と再デプロイが完了したら、LINEでメッセージを送信して動作確認してください。


