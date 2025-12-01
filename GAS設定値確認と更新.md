# GAS設定値確認と更新

## 📋 現在の設定値（CONFIG.mdより）

以下の値がCONFIG.mdに記載されています：

- **CHANNEL_SECRET**: `d339f155ebc1a0faae2f8331d987a28f`
- **CHANNEL_ACCESS_TOKEN**: `NCsJ7E4rv9ssZC9fzerbAJM+yWzbfMipcvyWy94q5vuM5b+7C7S+dfLepG1VtQmj782HgH+l3z0zXPfi/sj9aMQk/by36QS1HysFXmJ1hH+2vwA1Uqgu5f5jPE9O8Lg9/pHV79A2KiHvUL7zJQ6g9QdB04t89/1O/w1cDnyilFU=`
- **GEMINI_API_KEY**: `AIzaSyBBsDrDeLpeU0y-cwYh2kTR7Aw0eJ2lDoc`
- **SPREADSHEET_ID**: `1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o`

## 🔍 ステップ1: 現在の設定値を確認

### 1.1 GASエディタを開く

1. https://script.google.com/home にアクセス
2. 「ラデンシフトBot_GAS」プロジェクトを開く

### 1.2 設定値を確認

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

**問題がある場合:**
- 何も表示されない → 設定値が保存されていない
- `NOT SET` と表示される → 設定値が保存されていない

## 🔧 ステップ2: 設定値を更新（必要な場合）

### 2.1 Config.gsを開く

1. 左側のファイル一覧から「Config.gs」をクリック

### 2.2 setupInitialConfig()関数を更新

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

### 2.3 関数を実行

1. 関数選択ドロップダウンから `setupInitialConfig` を選択
2. **実行** ボタンをクリック
3. 初回実行時、権限の承認を求められます:
   - **権限を確認** → **詳細を表示** → **〇〇（安全ではないページ）に移動** → **許可**
4. 実行ログに「✓ 初期設定が完了しました」と表示されればOK

### 2.4 設定値の再確認

1. 関数選択ドロップダウンから `checkConfig` を選択
2. **実行** ボタンをクリック
3. 全ての設定値が表示されることを確認

### 2.5 セキュリティのため値を削除（重要）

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

## ✅ ステップ3: スプレッドシートへのアクセス確認

### 3.1 スプレッドシート構造を確認

1. 関数選択ドロップダウンから `testSheetStructure` を選択
2. **実行** ボタンをクリック
3. **実行**タブで結果を確認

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
=== 日付一覧（1行目） ===
列2: 2025/11/1
列3: 2025/11/2
...
```

**問題がある場合:**
- 「スプレッドシートが見つかりません」→ SPREADSHEET_IDが間違っている
- 「権限がありません」→ スプレッドシートの共有設定を確認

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
   - URL: `https://docs.google.com/spreadsheets/d/1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o/edit`
   - ID: `1N7iG7MVHcrxa9McNwWs6CnTd1vlkq8OTGkzseecVg7o`
2. GASの実行アカウントにスプレッドシートの編集権限があるか確認
3. スプレッドシートを開いて、共有設定を確認

### エラー: 権限がありません

**原因:** GASの実行アカウントにスプレッドシートの編集権限がない

**解決方法:**
1. スプレッドシートを開く
2. 「共有」ボタンをクリック
3. GASの実行アカウント（あなたのGoogleアカウント）に「編集者」権限を付与

## 📋 チェックリスト

設定値の確認と更新後、以下を確認してください:

- [ ] `checkConfig()`で全ての設定値が表示される
- [ ] `testSheetStructure()`でスプレッドシートにアクセスできる
- [ ] スプレッドシートの構造が正しい（月ごとのシート、キャスト名、日付）
- [ ] `setupInitialConfig()`から実際の値を削除した

## 📞 次のステップ

設定値の確認と更新が完了したら、**最初からセットアップ手順.md** の次のステップに進んでください。

1. ✅ **ステップ1: GASプロジェクトの設定値の設定**（完了）
2. **ステップ2: Vercelプロジェクトの作成と環境変数の設定**
3. **ステップ3: LINE Developers ConsoleでWebhook URLを設定**
4. **ステップ4: 動作確認**


