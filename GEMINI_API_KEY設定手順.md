# Gemini API Key 設定手順

## ステップ1: API キーを取得

1. https://aistudio.google.com/apikey にアクセス
2. **「Create API key」** をクリック
3. プロジェクトを選択（または新規作成）
4. 生成されたAPIキーをコピー

## ステップ2: GASに設定

### 方法A: Config.gsで設定（推奨）

1. GASエディタを開く:
   https://script.google.com/home/projects/18xhY6gDz3unKn9Ed0m_jsU3XwxAOWTW90pifg7SLAr4Q65_eiZQHr79D

2. **Config.gs** を開く

3. `setupInitialConfig()` 関数を編集:
   ```javascript
   function setupInitialConfig() {
     const configs = {
       CHANNEL_SECRET: 'YOUR_CHANNEL_SECRET_HERE',
       CHANNEL_ACCESS_TOKEN: 'YOUR_CHANNEL_ACCESS_TOKEN_HERE',
       GEMINI_API_KEY: 'あなたのGemini APIキーをここに貼り付け',
       SPREADSHEET_ID: '1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o'
     };
     // 以下略
   }
   ```

4. **実行** → `setupInitialConfig` を選択して実行

5. **重要**: 実行後、必ず `GEMINI_API_KEY` の値を削除！

### 方法B: 直接スクリプトプロパティに設定

1. GASエディタで **プロジェクトの設定** ⚙️ をクリック
2. **スクリプト プロパティ** セクション
3. **プロパティを追加** をクリック
4. プロパティ名: `GEMINI_API_KEY`
5. 値: あなたのAPIキー
6. **保存**

## ステップ3: 確認

GASエディタで `checkConfig` 関数を実行してマスキングされた値を確認

## ステップ4: テスト

LINEでメッセージを送信してテスト
