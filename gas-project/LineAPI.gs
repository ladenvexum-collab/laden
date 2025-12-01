/**
 * LineAPI.gs
 * LINE Messaging API 連携
 */

const LINE_API_BASE = 'https://api.line.me/v2/bot';

/**
 * 署名検証
 * @param {string} body - リクエストボディ
 * @param {string} signature - x-line-signature ヘッダの値
 * @return {boolean} 検証結果
 */
function verifySignature(body, signature) {
  const channelSecret = getConfig(CONFIG_KEYS.CHANNEL_SECRET);

  // HMAC-SHA256 で署名を計算
  const hash = Utilities.computeHmacSha256Signature(
    Utilities.newBlob(body).getBytes(),
    channelSecret
  );

  // Base64 エンコード
  const calculatedSignature = Utilities.base64Encode(hash);

  return calculatedSignature === signature;
}

/**
 * リプライメッセージ送信
 * @param {string} replyToken - リプライトークン
 * @param {Array} messages - メッセージオブジェクトの配列（最大5件）
 */
function replyMessage(replyToken, messages, logs) {
  const url = `${LINE_API_BASE}/message/reply`;
  const payload = {
    replyToken: replyToken,
    messages: messages
  };

  const options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getConfig(CONFIG_KEYS.CHANNEL_ACCESS_TOKEN)}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: false  // エラー詳細を確認するためfalseに変更
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();
    const logMsg = 'Reply response code: ' + responseCode;
    Logger.log(logMsg);
    Logger.log('Reply response: ' + responseText);
    if (logs) {
      logs.push('      ' + logMsg);
      if (responseCode !== 200) {
        logs.push('      Reply response error: ' + responseText);
      }
    }
    return response;
  } catch (error) {
    const errorMsg = 'ERROR in replyMessage: ' + error.toString();
    Logger.log(errorMsg);
    Logger.log('Error stack: ' + (error.stack || 'no stack'));
    if (logs) {
      logs.push('      ' + errorMsg);
    }
    throw error;
  }
}

/**
 * プッシュメッセージ送信
 * @param {string} userId - ユーザーID
 * @param {Array} messages - メッセージオブジェクトの配列
 */
function pushMessage(userId, messages) {
  const url = `${LINE_API_BASE}/message/push`;
  const payload = {
    to: userId,
    messages: messages
  };

  const options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getConfig(CONFIG_KEYS.CHANNEL_ACCESS_TOKEN)}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: false  // エラー詳細を確認するためfalseに変更
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();
    Logger.log('Push response code: ' + responseCode);
    Logger.log('Push response: ' + responseText);
    return response;
  } catch (error) {
    Logger.log('ERROR in pushMessage: ' + error.toString());
    Logger.log('Error stack: ' + (error.stack || 'no stack'));
    throw error;
  }
}

/**
 * メッセージコンテンツ取得（画像など）
 * @param {string} messageId - メッセージID
 * @return {Blob} コンテンツ（バイナリ）
 */
function getMessageContent(messageId) {
  const url = `${LINE_API_BASE}/message/${messageId}/content`;

  const options = {
    method: 'get',
    headers: {
      'Authorization': `Bearer ${getConfig(CONFIG_KEYS.CHANNEL_ACCESS_TOKEN)}`
    },
    muteHttpExceptions: false  // エラー詳細を確認するためfalseに変更
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    Logger.log('Get message content response code: ' + response.getResponseCode());
    return response.getBlob();
  } catch (error) {
    Logger.log('ERROR in getMessageContent: ' + error.toString());
    Logger.log('Error stack: ' + (error.stack || 'no stack'));
    throw error;
  }
}

/**
 * 単一件確認メッセージ作成
 * @param {string} sessionId - セッションID
 * @param {Object} item - シフト情報アイテム
 * @return {Array} メッセージオブジェクトの配列
 */
function createSingleItemConfirmation(sessionId, item) {
  const dateObj = new Date(item.date);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[dateObj.getDay()];
  const month = dateObj.getMonth() + 1;
  const day = dateObj.getDate();

  const text = `【シフト登録候補】\nキャスト:${item.cast_name}\n日付  :${month}/${day}(${weekday})\n内容  :${item.cell_value}(出勤)\n\nこの内容で登録してよいですか?`;

  const actions = [
    {
      type: 'postback',
      label: 'OK登録',
      data: JSON.stringify({
        type: 'confirm_single',
        sessionId: sessionId,
        index: 0
      })
    },
    {
      type: 'postback',
      label: '内容を修正する',
      data: JSON.stringify({
        type: 'edit_single',
        sessionId: sessionId,
        index: 0
      })
    },
    {
      type: 'postback',
      label: '今回は登録しない',
      data: JSON.stringify({
        type: 'cancel_single',
        sessionId: sessionId,
        index: 0
      })
    }
  ];

  return [{
    type: 'template',
    altText: 'シフト登録候補',
    template: {
      type: 'buttons',
      text: text,
      actions: actions
    }
  }];
}

/**
 * 複数件確認メッセージ作成
 * @param {string} sessionId - セッションID
 * @param {Array} items - シフト情報アイテムの配列
 * @return {Array} メッセージオブジェクトの配列
 */
function createMultipleItemsConfirmation(sessionId, items) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];

  let text = `【シフト登録候補(${items.length}件)】\n\n`;

  items.forEach((item, index) => {
    const dateObj = new Date(item.date);
    const weekday = weekdays[dateObj.getDay()];
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();

    text += `${index + 1}. ${item.cast_name}/${month}/${day}(${weekday})/${item.cell_value}(出勤)\n`;
  });

  text += '\nどうしますか?';

  const actions = [
    {
      type: 'postback',
      label: '全部まとめて登録',
      data: JSON.stringify({
        type: 'confirm_all',
        sessionId: sessionId
      })
    },
    {
      type: 'postback',
      label: '1件ずつ確認して登録',
      data: JSON.stringify({
        type: 'confirm_step',
        sessionId: sessionId,
        index: 0
      })
    },
    {
      type: 'postback',
      label: '今回は登録しない',
      data: JSON.stringify({
        type: 'cancel_all',
        sessionId: sessionId
      })
    }
  ];

  return [{
    type: 'template',
    altText: `シフト登録候補(${items.length}件)`,
    template: {
      type: 'buttons',
      text: text,
      actions: actions
    }
  }];
}
