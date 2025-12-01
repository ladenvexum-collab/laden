/**
 * SessionManager.gs
 * セッション管理（一時保存）
 */

/**
 * セッションを保存
 * @param {string} userId - LINE ユーザーID
 * @param {string} messageId - メッセージID
 * @param {Array} items - 抽出されたシフト情報
 * @return {string} セッションID
 */
function saveSession(userId, messageId, items) {
  const sessionId = `${userId}:${messageId}`;

  const sessionData = {
    userId: userId,
    messageId: messageId,
    items: items,
    status: 'waiting_confirmation',
    createdAt: new Date().toISOString()
  };

  const props = PropertiesService.getScriptProperties();
  props.setProperty(sessionId, JSON.stringify(sessionData));

  Logger.log('Session saved: ' + sessionId);
  return sessionId;
}

/**
 * セッションを取得
 * @param {string} sessionId - セッションID
 * @return {Object} セッションデータ
 */
function getSession(sessionId) {
  const props = PropertiesService.getScriptProperties();
  const sessionJson = props.getProperty(sessionId);

  if (!sessionJson) {
    throw new Error('セッションが見つかりません: ' + sessionId);
  }

  return JSON.parse(sessionJson);
}

/**
 * セッションを更新
 * @param {string} sessionId - セッションID
 * @param {Object} updates - 更新内容
 */
function updateSession(sessionId, updates) {
  const session = getSession(sessionId);
  const updatedSession = Object.assign(session, updates);

  const props = PropertiesService.getScriptProperties();
  props.setProperty(sessionId, JSON.stringify(updatedSession));

  Logger.log('Session updated: ' + sessionId);
}

/**
 * セッションを削除
 * @param {string} sessionId - セッションID
 */
function deleteSession(sessionId) {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty(sessionId);

  Logger.log('Session deleted: ' + sessionId);
}

/**
 * 古いセッションをクリーンアップ
 * @param {number} hours - 何時間前より古いセッションを削除（デフォルト: 24時間）
 */
function cleanupOldSessions(hours = 24) {
  const props = PropertiesService.getScriptProperties();
  const allProps = props.getProperties();

  const now = new Date();
  const threshold = now.getTime() - (hours * 60 * 60 * 1000);

  let deletedCount = 0;

  for (const [key, value] of Object.entries(allProps)) {
    // セッションIDの形式（userId:messageId）に一致するもののみ処理
    if (!key.includes(':')) continue;

    try {
      const session = JSON.parse(value);
      if (session.createdAt) {
        const createdAt = new Date(session.createdAt);
        if (createdAt.getTime() < threshold) {
          props.deleteProperty(key);
          deletedCount++;
        }
      }
    } catch (error) {
      // パースエラーは無視
    }
  }

  Logger.log(`Cleaned up ${deletedCount} old sessions`);
}

/**
 * 定期クリーンアップ用トリガー設定
 * 手動で1回実行してください
 */
function setupCleanupTrigger() {
  // 既存のトリガーを削除
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'cleanupOldSessions') {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  // 毎日午前3時に実行
  ScriptApp.newTrigger('cleanupOldSessions')
    .timeBased()
    .atHour(3)
    .everyDays(1)
    .create();

  Logger.log('Cleanup trigger setup complete');
}
