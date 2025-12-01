# Vercel環境変数設定手順（クイックガイド）

## 必要な値

### GAS_WEBHOOK_URL
```
https://script.google.com/macros/s/AKfycbx31ax_8vLJ-AQhrmheSUyPraGYLTupNqC-0xshClpqd6bpuIx9M5FZIPtJplUmdFo/exec
```

### LINE_CHANNEL_SECRET
```
d339f155ebc1a0faae2f8331d987a28f
```

## コマンドラインでの設定手順

### 1. Vercelにログイン
```bash
vercel login
```

### 2. 環境変数を追加

#### GAS_WEBHOOK_URL
```bash
vercel env add GAS_WEBHOOK_URL production
```
値: `https://script.google.com/macros/s/AKfycbx31ax_8vLJ-AQhrmheSUyPraGYLTupNqC-0xshClpqd6bpuIx9M5FZIPtJplUmdFo/exec`

```bash
vercel env add GAS_WEBHOOK_URL preview
```
同じ値を入力

```bash
vercel env add GAS_WEBHOOK_URL development
```
同じ値を入力

#### LINE_CHANNEL_SECRET
```bash
vercel env add LINE_CHANNEL_SECRET production
```
値: `d339f155ebc1a0faae2f8331d987a28f`

```bash
vercel env add LINE_CHANNEL_SECRET preview
```
同じ値を入力

```bash
vercel env add LINE_CHANNEL_SECRET development
```
同じ値を入力

### 3. 再デプロイ
```bash
vercel --prod
```

## 確認方法

### 環境変数が設定されたか確認
```bash
vercel env ls
```

### ログを確認
```bash
vercel logs https://raden-zeta.vercel.app --follow
```

## 注意事項

- 環境変数設定後、自動的に再デプロイが開始されます
- 再デプロイには1-2分かかります
- 設定後、LINEでメッセージを送信して動作確認してください


