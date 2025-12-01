# GAS設定値の更新手順

## 📋 現在の設定値（CONFIG.mdより）

以下の値がCONFIG.mdに記載されています：

- **CHANNEL_SECRET**: `d339f155ebc1a0faae2f8331d987a28f`
- **CHANNEL_ACCESS_TOKEN**: `NCsJ7E4rv9ssZC9fzerbAJM+yWzbfMipcvyWy94q5vuM5b+7C7S+dfLepG1VtQmj782HgH+l3z0zXPfi/sj9aMQk/by36QS1HysFXmJ1hH+2vwA1Uqgu5f5jPE9O8Lg9/pHV79A2KiHvUL7zJQ6g9QdB04t89/1O/w1cDnyilFU=`
- **GEMINI_API_KEY**: `AIzaSyBBsDrDeLpeU0y-cwYh2kTR7Aw0eJ2lDoc`
- **SPREADSHEET_ID**: `1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o`

## 🔧 GASで設定値を更新する手順

### ステップ1: GASエディタを開く

1. https://script.google.com/home にアクセス
2. 「ラデンシフトBot_GAS」プロジェクトを開く

### ステップ2: Config.gsを開く

1. 左側のファイル一覧から「Config.gs」をクリック

### ステップ3: setupInitialConfig()関数を更新

`setupInitialConfig()`関数の`configs`オブジェクトを以下のように更新してください：

```javascript
function setupInitialConfig() {
  const configs = {
    CHANNEL_SECRET: 'd339f155ebc1a0faae2f8331d987a28f',
    CHANNEL_ACCESS_TOKEN: 'NCsJ7E4rv9ssZC9fzerbAJM+yWzbfMipcvyWy94q5vuM5b+7C7S+dfLepG1VtQmj782HgH+l3z0zXPfi/sj9aMQk/by36QS1HysFXmJ1hH+2vwA1Uqgu5f5jPE9O8Lg9/pHV79A2KiHvUL7zJQ6g9QdB04t89/1O/w1cDnyilFU=',
    GEMINI_API_KEY: 'AIzaSyBBsDrDeLpeU0y-cwYh2kTR7Aw0eJ2lDoc',
    SPREADSHEET_ID: '1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o'
  };

  setConfigs(configs);
  Logger.log('✓ 初期設定が完了しました');
  Logger.log('⚠ セキュリティのため、この関数から実際の値を削除してください');
}
```

### ステップ4: 関数を実行

1. 関数選択ドロップダウンから `setupInitialConfig` を選択
2. **実行** ボタンをクリック
3. 初回実行時、権限の承認を求められます:
   - **権限を確認** → **詳細を表示** → **〇〇（安全ではないページ）に移動** → **許可**
4. 実行ログに「✓ 初期設定が完了しました」と表示されればOK

### ステップ5: 設定値の確認

1. 関数選択ドロップダウンから `checkConfig` を選択
2. **実行** ボタンをクリック
3. **実行**タブで結果を確認

**正常な場合の出力例:**
```
=== 現在の設定値 ===
CHANNEL_SECRET: d339...a28f
CHANNEL_ACCESS_TOKEN: NCsJ...ilFU=
GEMINI_API_KEY: AIza...lDoc
SPREADSHEET_ID: 1N7i...Vg7o
```

### ステップ6: セキュリティのため値を削除（重要）

設定値の保存が完了したら、**必ず**`setupInitialConfig()`関数から実際の値を削除してください：

```javascript
function setupInitialConfig() {
  const configs = {
    CHANNEL_SECRET: 'YOUR_CHANNEL_SECRET_HERE',
    CHANNEL_ACCESS_TOKEN: 'YOUR_CHANNEL_ACCESS_TOKEN_HERE',
    GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',
    SPREADSHEET_ID: 'YOUR_SPREADSHEET_ID_HERE'
  };

  setConfigs(configs);
  Logger.log('✓ 初期設定が完了しました');
  Logger.log('⚠ セキュリティのため、この関数から実際の値を削除してください');
}
```

## ✅ 確認方法

### 方法1: checkConfig()で確認

GASエディタで`checkConfig()`を実行して、設定値が保存されているか確認してください。

### 方法2: スプレッドシート構造を確認

GASエディタで`testSheetStructure()`を実行して、スプレッドシートにアクセスできるか確認してください。

**正常な場合の出力例:**
```
=== スプレッドシート構造確認 ===
ブック名: 2025年ラデンシフト
シート数: 12
シート名: 04
シート名: 05
...
シート名: 11
=== キャスト名一覧 ===
A2: ななほ
A3: みこと
...
```

## 🐛 トラブルシューティング

### エラー: 設定値が見つかりません

**原因:** 設定値が保存されていない

**解決方法:**
1. `setupInitialConfig()`を再実行
2. 実行ログでエラーがないか確認
3. `checkConfig()`で設定値を確認

### エラー: スプレッドシートが見つかりません

**原因:** SPREADSHEET_IDが間違っている、または権限がない

**解決方法:**
1. スプレッドシートのURLからIDを再確認
2. GASの実行アカウントにスプレッドシートの編集権限があるか確認
3. スプレッドシートを開いて、共有設定を確認

### エラー: 権限がありません

**原因:** GASの実行アカウントにスプレッドシートの編集権限がない

**解決方法:**
1. スプレッドシートを開く
2. 「共有」ボタンをクリック
3. GASの実行アカウント（あなたのGoogleアカウント）に「編集者」権限を付与

## 📞 次のステップ

1. 上記の手順でGASの設定値を更新
2. `checkConfig()`で設定値を確認
3. `testSheetStructure()`でスプレッドシートにアクセスできるか確認
4. LINEでメッセージを送信してテスト


