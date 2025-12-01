# ラデン シフト登録LINEボット v1 セットアップガイド

このドキュメントでは、シフト登録LINEボットを開発・運用するために必要な準備手順と、取得した情報の管理方法を説明します。

---

## 目次

1. [必要な環境・アカウント](#1-必要な環境アカウント)
2. [各種キー・IDの取得手順](#2-各種キーidの取得手順)
3. [取得した情報の記録方法](#3-取得した情報の記録方法)
4. [次のステップ](#4-次のステップ)

---

## 1. 必要な環境・アカウント

以下のアカウント・環境が必要です:

### 必須
- **Googleアカウント**: Google Apps Script、スプレッドシート、Gemini APIの利用
- **LINEアカウント**: LINE公式アカウント・Messaging APIの利用
- **Googleスプレッドシート**: 「2025年ラデンシフト」ブックの準備

### 推奨
- **GitHub/Gitアカウント**: ソースコード管理（任意）
- **clasp**: GASプロジェクトのローカル開発環境（任意）

---

## 2. 各種キー・IDの取得手順

### 2.1 LINE Messaging API の設定

#### ステップ1: LINE Developers でプロバイダー・チャネル作成

1. [LINE Developers Console](https://developers.line.biz/console/) にアクセス
2. **新規プロバイダー作成** または既存プロバイダーを選択
3. **新規チャネル作成** → 種類: **Messaging API**
4. チャネル基本情報を入力:
   - チャネル名: `ラデンシフト登録Bot` (任意の名前)
   - チャネル説明: `シフト登録を自動化するボット`
   - 業種: エンターテインメント等
   - 大業種・小業種: 適宜選択

#### ステップ2: チャネルアクセストークン発行

1. 作成したチャネルの **Messaging API設定** タブへ
2. **チャネルアクセストークン (長期)** セクションで **発行** ボタンをクリック
3. 生成されたトークンをコピーして保存
   - 形式: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...`
   - **🔑 必須情報**: `CHANNEL_ACCESS_TOKEN`

#### ステップ3: チャネルシークレット取得

1. チャネル基本設定タブの **チャネルシークレット** 欄を確認
2. コピーして保存
   - 形式: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **🔑 必須情報**: `CHANNEL_SECRET`

#### ステップ4: Webhook設定（後で実施）

- GAS Webアプリをデプロイ後、そのURLをWebhook URLに設定します
- 現時点では設定不要

---

### 2.2 Gemini API の設定

#### ステップ1: Google AI Studio でAPIキー発行

1. [Google AI Studio](https://aistudio.google.com/app/apikey) にアクセス
2. **Create API Key** ボタンをクリック
3. プロジェクトを選択（新規作成も可）
4. 生成されたAPIキーをコピーして保存
   - 形式: `AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **🔑 必須情報**: `GEMINI_API_KEY`

#### 注意事項
- Gemini 2.5 Pro を利用します（モデル: `gemini-2.5-pro`）
- 無料枠: 月間50リクエストまで（2025年11月時点、要確認）
- 商用利用時は課金設定を確認してください

---

### 2.3 Google スプレッドシート の準備

#### ステップ1: スプレッドシート「2025年ラデンシフト」を開く

1. 既存のスプレッドシートを開く、または新規作成
2. URLから **スプレッドシートID** を取得
   - URL形式: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - 例: `1A2B3C4D5E6F7G8H9I0J...`
   - **🔑 必須情報**: `SPREADSHEET_ID`

#### ステップ2: シート構造の確認

- 月ごとのシートタブ: `04`, `05`, `06`, ... `11` など
- 各シート:
  - **1行目**: B1以降に日付（例: `2025/11/1`, `2025/11/2`, ...）
  - **A列**: キャスト名（例: ななほ, みこと, ひな, ...）
  - **シフトセル**: 出勤時間（例: `19-24`, `21-LAST`, `同伴-L`）

#### ステップ3: 権限設定

- GASからアクセスできるよう、実行するGoogleアカウントに編集権限を付与

---

### 2.4 Google Apps Script プロジェクトの準備

#### ステップ1: 新規GASプロジェクト作成

1. [Google Apps Script](https://script.google.com/) にアクセス
2. **新しいプロジェクト** を作成
3. プロジェクト名を設定: `ラデンシフトBot_GAS`

#### ステップ2: プロジェクトIDの取得

1. 左サイドバーの **⚙️ プロジェクトの設定** をクリック
2. **スクリプトID** をコピー
   - 形式: `AKfycbxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **📝 参考情報**: `GAS_PROJECT_ID`

---

## 3. 取得した情報の記録方法

取得した情報は、以下の **CONFIG.md** ファイルに記録してください。

### 3.1 CONFIG.md ファイルの作成

プロジェクトルートに `CONFIG.md` を作成し、以下のテンプレートを使用:

```markdown
# シフト登録LINEボット v1 設定情報

## LINE Messaging API
- **チャネルシークレット** (`CHANNEL_SECRET`):
  - 値: `ここに記入`
  - 取得日: YYYY-MM-DD
  - 取得者: 名前

- **チャネルアクセストークン** (`CHANNEL_ACCESS_TOKEN`):
  - 値: `ここに記入`
  - 取得日: YYYY-MM-DD
  - 有効期限: なし（長期トークン）

- **Webhook URL**:
  - 値: `デプロイ後に記入`
  - 設定日: YYYY-MM-DD

## Gemini API
- **APIキー** (`GEMINI_API_KEY`):
  - 値: `ここに記入`
  - 取得日: YYYY-MM-DD
  - プロジェクト名: プロジェクト名

## Google スプレッドシート
- **スプレッドシートID** (`SPREADSHEET_ID`):
  - 値: `ここに記入`
  - シート名: 2025年ラデンシフト
  - URL: https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit

## GAS プロジェクト
- **プロジェクトID** (`GAS_PROJECT_ID`):
  - 値: `ここに記入`
  - プロジェクト名: ラデンシフトBot_GAS
  - URL: https://script.google.com/home/projects/{GAS_PROJECT_ID}

- **Webアプリ デプロイURL**:
  - 値: `デプロイ後に記入`
  - デプロイ日: YYYY-MM-DD
  - バージョン: 1

## 更新履歴
- YYYY-MM-DD: 初回セットアップ完了
```

### 3.2 セキュリティ上の注意

- **CONFIG.md は .gitignore に追加してください**
- GitHubなどの公開リポジトリにプッシュしないこと
- 実際の運用では、GASの `PropertiesService` に格納することを推奨

---

## 4. 次のステップ

### 4.1 あなた（開発者）が実施すること

1. **LINE Developers でチャネル作成**
   - チャネルアクセストークン取得
   - チャネルシークレット確認

2. **Google AI Studio でAPIキー発行**
   - Gemini APIキー取得

3. **スプレッドシート準備**
   - 「2025年ラデンシフト」のスプレッドシートIDを確認
   - シート構造が仕様通りか確認

4. **CONFIG.md ファイルに情報を記録**
   - 上記テンプレートに従って記入

5. **情報提供**
   - 記入済みの CONFIG.md の内容を共有（または口頭で提供）

### 4.2 私（AI）が実施すること

情報をいただいた後、以下を実施します:

1. **GASプロジェクトのベースコード作成**
   - `Code.gs`: メインロジック
   - `Config.gs`: 設定値管理
   - `LineAPI.gs`: LINE API連携
   - `GeminiAPI.gs`: Gemini API連携
   - `SheetManager.gs`: スプレッドシート操作
   - `SessionManager.gs`: セッション管理

2. **設定値の記録先セットアップ**
   - PropertiesService への保存方法実装
   - または設定管理用スプレッドシート作成

3. **デプロイ手順の提供**
   - Webアプリとしてデプロイする手順書

4. **動作確認手順の提供**
   - LINE Webhook設定
   - 初回テスト方法

---

## よくある質問

### Q1: LINE公式アカウントは有料ですか？
A: Messaging APIは無料プランで利用可能です。ただし、月間メッセージ数に制限があります（2025年時点で200通/月）。

### Q2: Gemini APIの料金は？
A: 2025年11月時点では、Gemini 2.5 Proは月間50リクエストまで無料です（要確認）。詳細は [Google AI Studio 料金](https://ai.google.dev/pricing) を参照。

### Q3: スプレッドシートのバックアップは必要？
A: 推奨します。Google ドライブの版管理機能を有効化するか、定期的にエクスポートしてください。

### Q4: GASのデプロイ権限は？
A: スプレッドシートの編集権限を持つGoogleアカウントであれば、GASプロジェクトの作成・デプロイが可能です。

---

## トラブルシューティング

### LINE Webhook が反応しない
- Webhook URLが正しく設定されているか確認
- GAS Webアプリが「全員（匿名ユーザーを含む）」でデプロイされているか確認
- LINE Developersコンソールで「Webhookの利用」がONになっているか確認

### Gemini APIでエラーが出る
- APIキーが正しいか確認
- 無料枠を超過していないか確認
- リクエストのJSON形式が正しいか確認

### スプレッドシートに書き込めない
- スプレッドシートIDが正しいか確認
- GAS実行アカウントに編集権限があるか確認
- シート名（月タブ名）が正しいか確認

---

**次は、CONFIG.md に情報を記入して共有してください。**
