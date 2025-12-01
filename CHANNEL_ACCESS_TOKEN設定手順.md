# LINE Channel Access Token 設定手順

## ステップ1: Channel Access Token を取得

1. **LINE Developers Console** にアクセス:
   https://developers.line.biz/console/

2. チャネルを選択

3. **「Messaging API」** タブをクリック

4. 下にスクロールして **「Channel access token」** セクションを探す

5. **「Issue」** ボタンをクリック（まだ発行していない場合）

6. 表示された長いトークンをコピー
   - 形式: `eyJ...` で始まる長い文字列

## ステップ2: GASのスクリプトプロパティに設定

### 方法A: 直接スクリプトプロパティに設定（推奨）

1. GASエディタを開く:
   https://script.google.com/home/projects/18xhY6gDz3unKn9Ed0m_jsU3XwxAOWTW90pifg7SLAr4Q65_eiZQHr79D

2. **⚙️ プロジェクトの設定** をクリック

3. **スクリプト プロパティ** セクション

4. **プロパティを追加** をクリック

5. 入力:
   - プロパティ名: `CHANNEL_ACCESS_TOKEN`
   - 値: (コピーしたトークンを貼り付け)

6. **保存**

### 方法B: Config.gsで設定

1. **Config.gs** を開く

2. `setupInitialConfig()` 関数を編集:
   ```javascript
   function setupInitialConfig() {
     const configs = {
       CHANNEL_SECRET: 'YOUR_CHANNEL_SECRET_HERE',
       CHANNEL_ACCESS_TOKEN: 'コピーしたトークンをここに貼り付け',
       GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',
       SPREADSHEET_ID: '1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o'
     };
     // 以下略
   }
   ```

3. **実行** → `setupInitialConfig` を選択

4. **重要**: 実行後、必ずトークンの値を削除！

## ステップ3: 確認

GASエディタで `checkConfig` 関数を実行して、すべての設定値が表示されることを確認

## ステップ4: テスト

LINEでメッセージを送信してテスト
