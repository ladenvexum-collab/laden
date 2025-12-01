# GitHubリポジトリ切り替え手順

## 📋 現在の状況

- **現在のリモート**: `https://github.com/syun1077/raden.git`
- **新しいリモート**: `https://github.com/ladenvexum-collab/laden.git`

## 🔄 リモートリポジトリを変更する方法

### 方法1: 既存のoriginを変更（推奨）

既存のoriginを新しいリポジトリに変更します。

```bash
# 既存のoriginを削除
git remote remove origin

# 新しいoriginを追加
git remote add origin https://github.com/ladenvexum-collab/laden.git

# 確認
git remote -v
```

### 方法2: 新しいリモートを追加（両方保持）

既存のリモートを保持しつつ、新しいリモートを追加します。

```bash
# 新しいリモートを追加（名前: laden）
git remote add laden https://github.com/ladenvexum-collab/laden.git

# 確認
git remote -v
```

## 📤 コードをプッシュする手順

### ステップ1: 変更をコミット

```bash
# 変更をステージング
git add .

# コミット
git commit -m "Initial commit: ラデンシフト登録LINEボット"
```

### ステップ2: 新しいリポジトリにプッシュ

#### 方法1を使用した場合（originを変更）

```bash
# メインブランチにプッシュ
git push -u origin main
```

#### 方法2を使用した場合（新しいリモートを追加）

```bash
# ladenリモートにプッシュ
git push -u laden main
```

## ⚠️ 注意事項

1. **リポジトリが空の場合**: 初回プッシュは問題ありません
2. **リポジトリに既存のコードがある場合**: 競合が発生する可能性があります
3. **権限の確認**: `ladenvexum-collab` 組織への書き込み権限があるか確認してください

## 🔐 権限エラーの場合

プッシュ時に権限エラーが発生した場合：

1. **GitHubで認証を確認**
   - Personal Access Tokenが必要な場合があります
   - https://github.com/settings/tokens でトークンを生成

2. **SSHキーを使用**
   ```bash
   git remote set-url origin git@github.com:ladenvexum-collab/laden.git
   ```

## ✅ 確認

プッシュ後、以下で確認してください：

1. https://github.com/ladenvexum-collab/laden にアクセス
2. ファイルが正しくプッシュされているか確認


