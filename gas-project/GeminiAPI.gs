/**
 * GeminiAPI.gs
 * Gemini 2.5 Pro API 連携
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_MODEL = 'gemini-2.5-pro';

/**
 * テキストからシフト情報を抽出
 * @param {string} text - 入力テキスト
 * @return {Array} 抽出されたシフト情報アイテムの配列
 */
function extractShiftInfoFromText(text) {
  const apiKey = getConfig(CONFIG_KEYS.GEMINI_API_KEY);
  const spreadsheetId = getConfig(CONFIG_KEYS.SPREADSHEET_ID);

  // キャスト名候補を取得
  const castNames = getCastNames(spreadsheetId);

  // Gemini へのプロンプト作成
  const prompt = createShiftExtractionPrompt(text, castNames, null);

  // Gemini API 呼び出し
  const result = callGeminiAPI(apiKey, prompt);

  return result.items || [];
}

/**
 * 画像からシフト情報を抽出
 * @param {Blob} imageBlob - 画像データ
 * @return {Array} 抽出されたシフト情報アイテムの配列
 */
function extractShiftInfoFromImage(imageBlob) {
  const apiKey = getConfig(CONFIG_KEYS.GEMINI_API_KEY);
  const spreadsheetId = getConfig(CONFIG_KEYS.SPREADSHEET_ID);

  // キャスト名候補を取得
  const castNames = getCastNames(spreadsheetId);

  // 画像を Base64 エンコード
  const base64Image = Utilities.base64Encode(imageBlob.getBytes());
  const mimeType = imageBlob.getContentType();

  // Gemini へのプロンプト作成
  const prompt = createShiftExtractionPrompt('', castNames, {
    data: base64Image,
    mimeType: mimeType
  });

  // Gemini API 呼び出し
  const result = callGeminiAPI(apiKey, prompt);

  return result.items || [];
}

/**
 * シフト抽出プロンプト作成
 * @param {string} text - テキスト
 * @param {Array} castNames - キャスト名候補
 * @param {Object} image - 画像データ（オプション）
 * @return {Object} Gemini API リクエストペイロード
 */
function createShiftExtractionPrompt(text, castNames, image) {
  const today = new Date();
  const todayStr = Utilities.formatDate(today, 'Asia/Tokyo', 'yyyy-MM-dd');

  const systemInstruction = `あなたはシフト管理アシスタントです。
テキストまたは画像から、以下の情報を抽出してください:
- キャスト名（${castNames.join('、')}のいずれか）
- 日付（YYYY-MM-DD形式、2025年と想定）
- シフト内容（例: 19-24, 21-LAST, 同伴-L など）

重要な指示:
1. キャスト名は「ななちゃん」「なな」などの愛称も${castNames.join('、')}のいずれかに正確にマッピングしてください
2. 最大10件まで抽出してください
3. 出勤情報（kind: "work"）のみを抽出してください
4. 自信度（confidence）も含めてください
5. 今日の日付: ${todayStr}`;

  const contents = [];

  // テキスト部分
  if (text) {
    contents.push({
      role: 'user',
      parts: [{ text: systemInstruction + '\n\n入力テキスト:\n' + text }]
    });
  }

  // 画像部分
  if (image) {
    contents.push({
      role: 'user',
      parts: [
        { text: systemInstruction + '\n\n画像からシフト情報を抽出してください。' },
        {
          inline_data: {
            mime_type: image.mimeType,
            data: image.data
          }
        }
      ]
    });
  }

  const schema = {
    type: 'object',
    properties: {
      items: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            intent: { type: 'string' },
            confidence: { type: 'number' },
            cast_name: { type: 'string' },
            cast_name_confidence: { type: 'number' },
            cast_name_candidates_ranked: {
              type: 'array',
              items: { type: 'string' }
            },
            date: { type: 'string' },
            cell_value: { type: 'string' },
            kind: { type: 'string' },
            comment: { type: 'string' },
            raw_text_excerpt: { type: 'string' }
          },
          required: ['cast_name', 'date', 'cell_value', 'kind']
        }
      }
    },
    required: ['items']
  };

  return {
    contents: contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
      responseSchema: schema
    }
  };
}

/**
 * Gemini API 呼び出し
 * @param {string} apiKey - APIキー
 * @param {Object} payload - リクエストペイロード
 * @return {Object} レスポンスJSON
 */
function callGeminiAPI(apiKey, payload) {
  const url = `${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const responseCode = response.getResponseCode();

  if (responseCode !== 200) {
    Logger.log('Gemini API Error: ' + response.getContentText());
    throw new Error('Gemini API 呼び出しに失敗しました');
  }

  const result = JSON.parse(response.getContentText());
  Logger.log('Gemini response: ' + JSON.stringify(result));

  // レスポンスから JSON を抽出
  if (result.candidates && result.candidates.length > 0) {
    const candidate = result.candidates[0];
    if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
      const jsonText = candidate.content.parts[0].text;
      return JSON.parse(jsonText);
    }
  }

  throw new Error('Gemini からの応答を解析できませんでした');
}

/**
 * キャスト名候補を取得
 * @param {string} spreadsheetId - スプレッドシートID
 * @return {Array} キャスト名の配列
 */
function getCastNames(spreadsheetId) {
  const ss = SpreadsheetApp.openById(spreadsheetId);

  // 最新の月シートを取得（例: "11"）
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const monthStr = String(currentMonth).padStart(2, '0');

  let sheet = ss.getSheetByName(monthStr);

  // 見つからない場合は他の月を探す
  if (!sheet) {
    const sheets = ss.getSheets();
    sheet = sheets.find(s => /^\d{2}$/.test(s.getName()));
  }

  if (!sheet) {
    throw new Error('月別シートが見つかりません');
  }

  // A列からキャスト名を取得（A2以降、空白でないセル）
  const aColumn = sheet.getRange('A:A').getValues();
  const castNames = [];

  for (let i = 1; i < aColumn.length; i++) { // A2から開始
    const value = aColumn[i][0];
    if (!value || value.toString().trim() === '') break;

    // 「総勤務時間」などの集計行は除外
    if (value.includes('総') || value.includes('時間')) continue;

    castNames.push(value.toString().trim());
  }

  Logger.log('Cast names: ' + castNames.join(', '));
  return castNames;
}
