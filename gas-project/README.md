# ラデン シフト登録LINEボット v1

## 概要

ホストクラブ「ラデン」向けの自動シフト登録システムです。
黒服がキャストからのシフト連絡（テキスト/画像）をLINEボットに送るだけで、Gemini 2.5 Proが内容を解析し、スプレッドシート「2025年ラデンシフト」に自動登録します。

## ファイル構成

```
gas-project/
├── appsscript.json       # GAS プロジェクト設定
├── Code.gs               # メインエントリーポイント
├── Config.gs             # 設定値管理
├── LineAPI.gs            # LINE Messaging API 連携
├── GeminiAPI.gs          # Gemini 2.5 Pro API 連携
├── SheetManager.gs       # スプレッドシート操作
├── SessionManager.gs     # セッション管理
├── PostbackHandler.gs    # Postback イベント処理
└── README.md             # このファイル
```

## 主要機能

- テキスト/画像からシフト情報の自動抽出（Gemini 2.5 Pro）
- キャスト名の柔軟なマッチング（愛称対応）
- 最大10件のシフトをまとめて登録
- 既存シフトの上書き確認
- セッション管理による段階的な確認フロー

## 技術スタック

- **バックエンド**: Google Apps Script (GAS)
- **メッセージング**: LINE Messaging API
- **AI**: Gemini 2.5 Pro (Google AI Studio)
- **データストア**: Google スプレッドシート

## セットアップ

詳細は以下を参照してください:
- [SETUP_GUIDE.md](../SETUP_GUIDE.md): 初回セットアップ手順
- [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md): デプロイ手順

### クイックスタート

1. **設定値の準備**
   - LINE Messaging API のチャネルアクセストークン・シークレット
   - Gemini API キー
   - スプレッドシートID

2. **設定値の登録**
   ```javascript
   // Config.gs の setupInitialConfig() 関数を編集して実行
   ```

3. **GASプロジェクトのデプロイ**
   - Webアプリとして公開
   - 実行: 自分
   - アクセス: 全員（匿名ユーザーを含む）

4. **Webhook URLの設定**
   - デプロイURLをLINE DevelopersコンソールのWebhook URLに設定

## 開発者向け情報

### 関数一覧

#### Code.gs
- `doPost(e)`: Webhookエンドポイント
- `doGet(e)`: テスト用エンドポイント
- `handleEvent(event)`: イベント振り分け
- `handleTextMessage(event)`: テキストメッセージ処理
- `handleImageMessage(event)`: 画像メッセージ処理

#### Config.gs
- `getConfig(key)`: 設定値取得
- `setConfigs(configs)`: 設定値一括登録
- `setupInitialConfig()`: 初回セットアップ用
- `checkConfig()`: 設定値確認（マスキング表示）

#### LineAPI.gs
- `verifySignature(body, signature)`: 署名検証
- `replyMessage(replyToken, messages)`: リプライ送信
- `pushMessage(userId, messages)`: プッシュ送信
- `getMessageContent(messageId)`: 画像コンテンツ取得

#### GeminiAPI.gs
- `extractShiftInfoFromText(text)`: テキストから抽出
- `extractShiftInfoFromImage(imageBlob)`: 画像から抽出
- `callGeminiAPI(apiKey, payload)`: API呼び出し
- `getCastNames(spreadsheetId)`: キャスト名一覧取得

#### SheetManager.gs
- `registerShiftsToSheet(items)`: シフト登録
- `findCastRow(sheet, castName)`: キャスト行検索
- `findDateColumn(sheet, dateObj)`: 日付列検索
- `overwriteConflicts(conflicts)`: コンフリクト上書き

#### SessionManager.gs
- `saveSession(userId, messageId, items)`: セッション保存
- `getSession(sessionId)`: セッション取得
- `updateSession(sessionId, updates)`: セッション更新
- `deleteSession(sessionId)`: セッション削除
- `cleanupOldSessions(hours)`: 古いセッションのクリーンアップ

#### PostbackHandler.gs
- `handlePostbackEvent(event)`: Postback処理
- `handleConfirmSingle()`: 単一件確認
- `handleConfirmAll()`: 複数件まとめて確認
- `handleOverwriteAll()`: 上書き確認

### テスト方法

#### 設定値の確認
```javascript
// スクリプトエディタで実行
checkConfig();
// ログに設定値がマスキング表示される
```

#### スプレッドシート構造の確認
```javascript
// スクリプトエディタで実行
testSheetStructure();
// ログにシート構造が表示される
```

#### Webhook テスト
1. GASをWebアプリとしてデプロイ
2. `curl` または Postman で POST リクエスト送信
3. 実行ログを確認

### ログ確認

- スクリプトエディタ > 実行ログ
- Apps Script ダッシュボード > 実行数
- LINE Developersコンソール > Webhook ログ

## トラブルシューティング

### Q: 署名検証でエラーが出る
A: `CHANNEL_SECRET` が正しく設定されているか確認してください。

### Q: Gemini API でエラーが出る
A: `GEMINI_API_KEY` が正しく設定されているか、無料枠を超過していないか確認してください。

### Q: スプレッドシートに書き込めない
A: `SPREADSHEET_ID` が正しいか、実行アカウントに編集権限があるか確認してください。

### Q: LINE からメッセージが届かない
A: Webhook URLが正しく設定されているか、GASが「全員」に公開されているか確認してください。

## ライセンス

Private - ラデン専用

## 作成者

開発者: Claude Code（with Human Operator）
作成日: 2025年
