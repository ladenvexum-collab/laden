/**
 * Code.gs
 * メインエントリーポイント
 *
 * LINE Webhook を受信し、メッセージを処理します。
 */

/**
 * LINE Webhook エンドポイント（デバッグ版）
 * @param {Object} e - POSTリクエストイベント
 */
function doPost(e) {
  const logs = [];
  logs.push('=== doPost START at ' + new Date().toISOString() + ' ===');

  try {
    // リクエスト情報をログ
    logs.push('Has postData: ' + !!e.postData);

    const raw = e.postData && e.postData.contents;
    logs.push('Raw body length: ' + (raw ? raw.length : 0));
    logs.push('Raw body preview: ' + (raw ? raw.substring(0, 200) : 'null'));

    // リクエストボディをパース
    const body = raw || '{}';
    const bodyObj = JSON.parse(body);
    logs.push('Parsed body keys: ' + Object.keys(bodyObj).join(', '));

    const events = bodyObj.events || [];
    logs.push('Events count: ' + events.length);

    // イベントがない場合は即座に返す
    if (events.length === 0) {
      logs.push('No events - verification request');
      return ContentService.createTextOutput(
        JSON.stringify({ status: 'ok', logs: logs })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // イベント詳細をログ
    events.forEach((event, index) => {
      logs.push('Event ' + index + ' type: ' + event.type);
      if (event.message) {
        logs.push('Event ' + index + ' message type: ' + event.message.type);
        logs.push('Event ' + index + ' text: ' + (event.message.text || 'N/A'));
      }
      logs.push('Event ' + index + ' replyToken: ' + (event.replyToken || 'N/A'));
      logs.push('Event ' + index + ' userId: ' + (event.source && event.source.userId ? event.source.userId : 'N/A'));
    });

    // 署名検証スキップ（Vercelで既に検証済み）
    logs.push('Signature verification: Skipped (already verified by Vercel proxy)');

    // 各イベントを処理
    logs.push('Starting event processing...');
    events.forEach((event, index) => {
      logs.push('Processing event ' + index + '...');
      try {
        handleEvent(event, logs);
        logs.push('Event ' + index + ' processed successfully');
      } catch (eventError) {
        logs.push('ERROR processing event ' + index + ': ' + eventError.toString());
        logs.push('Event error stack: ' + (eventError.stack || 'no stack'));
      }
    });

    logs.push('=== doPost END - SUCCESS ===');
    
    // ログをスプレッドシートに保存（オプション、エラーは無視）
    saveLogsToSheet(logs);
    
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok', logs: logs })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    logs.push('=== doPost END - ERROR ===');
    logs.push('Error: ' + error.toString());
    logs.push('Error stack: ' + (error.stack || 'no stack'));

    // エラーログもスプレッドシートに保存（エラーは無視）
    saveLogsToSheet(logs);

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', logs: logs, error: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * イベントハンドラ
 * @param {Object} event - LINE イベント
 * @param {Array} logs - ログ配列
 */
function handleEvent(event, logs) {
  const replyToken = event.replyToken;

  try {
    logs.push('  handleEvent called for type: ' + event.type);

    // Postback イベント処理
    if (event.type === 'postback') {
      logs.push('  Routing to handlePostbackEvent');
      handlePostbackEvent(event, logs);
      return;
    }

    // メッセージイベント処理
    if (event.type !== 'message') {
      logs.push('  Non-message event, skipping: ' + event.type);
      return;
    }

    const messageType = event.message.type;
    const userId = event.source.userId;

    logs.push('  Message type: ' + messageType);
    logs.push('  User ID: ' + userId);

    if (messageType === 'text') {
      logs.push('  Routing to handleTextMessage');
      handleTextMessage(event, logs);

    } else if (messageType === 'image') {
      logs.push('  Routing to handleImageMessage');
      handleImageMessage(event, logs);

    } else {
      logs.push('  Unsupported message type: ' + messageType);
      replyMessage(replyToken, [{
        type: 'text',
        text: 'テキストまたは画像でシフト情報を送信してください。'
      }], logs);
    }

    logs.push('  handleEvent completed');

  } catch (error) {
    logs.push('  ERROR in handleEvent: ' + error.toString());
    logs.push('  Stack: ' + (error.stack || 'no stack'));
    replyMessage(replyToken, [{
      type: 'text',
      text: 'エラーが発生しました。もう一度お試しください。'
    }], logs);
  }
}

/**
 * テキストメッセージ処理
 * @param {Object} event - LINE イベント
 * @param {Array} logs - ログ配列
 */
function handleTextMessage(event, logs) {
  const text = event.message.text;
  const replyToken = event.replyToken;
  const userId = event.source.userId;
  const messageId = event.message.id;

  logs.push('    handleTextMessage called');
  logs.push('    Text: "' + text + '"');
  logs.push('    Reply Token: ' + replyToken);
  logs.push('    User ID: ' + userId);
  logs.push('    Message ID: ' + messageId);

  try {
    // 環境変数チェック
    logs.push('    Checking environment variables...');
    try {
      const hasGeminiKey = !!PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
      const hasAccessToken = !!PropertiesService.getScriptProperties().getProperty('CHANNEL_ACCESS_TOKEN');
      const hasSpreadsheetId = !!PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
      logs.push('    GEMINI_API_KEY: ' + (hasGeminiKey ? 'SET' : 'NOT SET'));
      logs.push('    CHANNEL_ACCESS_TOKEN: ' + (hasAccessToken ? 'SET' : 'NOT SET'));
      logs.push('    SPREADSHEET_ID: ' + (hasSpreadsheetId ? 'SET' : 'NOT SET'));
    } catch (configError) {
      logs.push('    ERROR checking config: ' + configError.toString());
    }

    // Gemini でシフト情報を抽出
    logs.push('    Calling Gemini API...');
    const extractedItems = extractShiftInfoFromText(text);
    logs.push('    Extracted items count: ' + extractedItems.length);

    if (extractedItems.length > 0) {
      logs.push('    Items: ' + JSON.stringify(extractedItems).substring(0, 200));
    }

    // セッションに保存
    logs.push('    Saving session...');
    const sessionId = saveSession(userId, messageId, extractedItems);
    logs.push('    Session ID: ' + sessionId);

    // 確認メッセージを送信
    logs.push('    Sending confirmation message...');
    sendConfirmationMessage(replyToken, sessionId, extractedItems, logs);
    logs.push('    Confirmation message sent');
    logs.push('    handleTextMessage completed');

  } catch (error) {
    logs.push('    ERROR in handleTextMessage: ' + error.toString());
    logs.push('    Stack: ' + (error.stack || 'no stack'));

    // エラー時でもユーザーに通知
    try {
      logs.push('    Attempting to send error notification to user...');
      replyMessage(replyToken, [{
        type: 'text',
        text: 'エラーが発生しました。もう一度お試しください。\n\nエラー: ' + error.toString()
      }], logs);
      logs.push('    Error notification sent');
    } catch (replyError) {
      logs.push('    Failed to send error notification: ' + replyError.toString());
    }

    throw error;
  }
}

/**
 * 画像メッセージ処理
 * @param {Object} event - LINE イベント
 */
function handleImageMessage(event) {
  const messageId = event.message.id;
  const replyToken = event.replyToken;
  const userId = event.source.userId;

  Logger.log('Received image: ' + messageId);

  // 画像コンテンツを取得
  const imageData = getMessageContent(messageId);

  // Gemini でシフト情報を抽出（画像から）
  const extractedItems = extractShiftInfoFromImage(imageData);

  // セッションに保存
  const sessionId = saveSession(userId, messageId, extractedItems);

  // 確認メッセージを送信
  sendConfirmationMessage(replyToken, sessionId, extractedItems);
}

/**
 * 確認メッセージ送信
 * @param {string} replyToken - リプライトークン
 * @param {string} sessionId - セッションID
 * @param {Array} items - 抽出されたシフト情報
 */
function sendConfirmationMessage(replyToken, sessionId, items, logs) {
  // items.length に応じてメッセージを分岐
  if (items.length === 0) {
    // 抽出失敗
    replyMessage(replyToken, [{
      type: 'text',
      text: 'シフト情報を読み取れませんでした。\nもう一度「日付」と「時間」が分かるように送信してください。'
    }], logs);

  } else if (items.length === 1) {
    // 単一件
    const messages = createSingleItemConfirmation(sessionId, items[0]);
    replyMessage(replyToken, messages, logs);

  } else {
    // 複数件（2〜10件）
    const messages = createMultipleItemsConfirmation(sessionId, items);
    replyMessage(replyToken, messages, logs);
  }
}

/**
 * テスト用エンドポイント（GET）
 */
function doGet(e) {
  return ContentService.createTextOutput(
    'ラデン シフト登録LINEボット v1 is running.'
  );
}

/**
 * 手動テスト用関数
 */
function testConfig() {
  checkConfig();
}
