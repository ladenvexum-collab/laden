/**
 * Config.gs
 * 設定値管理
 *
 * PropertiesService を使って機密情報を安全に管理します。
 */

/**
 * 設定値のキー定数
 */
const CONFIG_KEYS = {
  CHANNEL_SECRET: 'CHANNEL_SECRET',
  CHANNEL_ACCESS_TOKEN: 'CHANNEL_ACCESS_TOKEN',
  GEMINI_API_KEY: 'GEMINI_API_KEY',
  SPREADSHEET_ID: 'SPREADSHEET_ID'
};

/**
 * 設定値を取得
 * @param {string} key - 設定キー
 * @return {string} 設定値
 */
function getConfig(key) {
  const props = PropertiesService.getScriptProperties();
  const value = props.getProperty(key);

  if (!value) {
    throw new Error(`設定値が見つかりません: ${key}`);
  }

  return value;
}

/**
 * 設定値を一括設定（初回セットアップ用）
 * @param {Object} configs - 設定オブジェクト
 */
function setConfigs(configs) {
  const props = PropertiesService.getScriptProperties();
  props.setProperties(configs);
  Logger.log('設定値を保存しました');
}

/**
 * 初回セットアップ関数
 * 以下の値を実際の値に置き換えて実行してください
 *
 * 実行方法:
 * 1. 下記の configs オブジェクトに実際の値を記入
 * 2. スクリプトエディタで本関数を選択
 * 3. 実行ボタンをクリック
 * 4. 権限の許可を求められたら承認
 * 5. 実行後は必ず値を削除すること（セキュリティのため）
 */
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

/**
 * 設定値の確認用（デバッグ用）
 * マスキングして表示します
 */
function checkConfig() {
  const props = PropertiesService.getScriptProperties();
  const allProps = props.getProperties();

  Logger.log('=== 現在の設定値 ===');
  for (const [key, value] of Object.entries(allProps)) {
    // 最初の4文字と最後の4文字のみ表示
    const masked = value.length > 8
      ? `${value.substring(0, 4)}...${value.substring(value.length - 4)}`
      : '****';
    Logger.log(`${key}: ${masked}`);
  }
}

/**
 * 設定値をクリア（リセット用）
 * 注意: すべての設定が削除されます
 */
function clearAllConfig() {
  const props = PropertiesService.getScriptProperties();
  props.deleteAllProperties();
  Logger.log('✓ すべての設定値をクリアしました');
}
