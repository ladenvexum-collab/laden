/**
 * SheetManager.gs
 * スプレッドシート操作
 */

/**
 * シフトをスプレッドシートに登録
 * @param {Array} items - シフト情報アイテムの配列
 * @return {Object} 登録結果 { success: [], conflicts: [] }
 */
function registerShiftsToSheet(items) {
  const spreadsheetId = getConfig(CONFIG_KEYS.SPREADSHEET_ID);
  const ss = SpreadsheetApp.openById(spreadsheetId);

  const success = [];
  const conflicts = [];

  items.forEach((item, index) => {
    // kind が "work" かつ cast_name が null でないもののみ処理
    if (item.kind !== 'work' || !item.cast_name) {
      Logger.log(`Skipping item ${index}: kind=${item.kind}, cast_name=${item.cast_name}`);
      return;
    }

    try {
      // シート取得
      const dateObj = new Date(item.date);
      const month = dateObj.getMonth() + 1;
      const monthStr = String(month).padStart(2, '0');
      const sheet = ss.getSheetByName(monthStr);

      if (!sheet) {
        throw new Error(`シート "${monthStr}" が見つかりません`);
      }

      // 行（キャスト）の特定
      const castRow = findCastRow(sheet, item.cast_name);
      if (castRow === -1) {
        throw new Error(`キャスト "${item.cast_name}" が見つかりません`);
      }

      // 列（日付）の特定
      const dateCol = findDateColumn(sheet, dateObj);
      if (dateCol === -1) {
        throw new Error(`日付 "${item.date}" の列が見つかりません`);
      }

      // セルの現在値を取得
      const cell = sheet.getRange(castRow, dateCol);
      const currentValue = cell.getValue();

      if (currentValue && currentValue.toString().trim() !== '') {
        // 既存値あり → コンフリクト
        conflicts.push({
          item: item,
          row: castRow,
          col: dateCol,
          currentValue: currentValue.toString(),
          newValue: item.cell_value,
          sheet: sheet
        });
      } else {
        // 空欄 → 書き込み
        cell.setValue(item.cell_value);
        success.push({
          item: item,
          row: castRow,
          col: dateCol
        });
        Logger.log(`Registered: ${item.cast_name} ${item.date} ${item.cell_value}`);
      }

    } catch (error) {
      Logger.log(`Error registering item ${index}: ${error.toString()}`);
      throw error;
    }
  });

  return { success, conflicts };
}

/**
 * キャスト名から行番号を取得
 * @param {Sheet} sheet - シート
 * @param {string} castName - キャスト名
 * @return {number} 行番号（見つからない場合は -1）
 */
function findCastRow(sheet, castName) {
  const aColumn = sheet.getRange('A:A').getValues();

  for (let i = 1; i < aColumn.length; i++) { // A2から開始
    const value = aColumn[i][0];
    if (!value) break;

    if (value.toString().trim() === castName) {
      return i + 1; // 1-indexed
    }
  }

  return -1;
}

/**
 * 日付から列番号を取得
 * @param {Sheet} sheet - シート
 * @param {Date} dateObj - 日付オブジェクト
 * @return {number} 列番号（見つからない場合は -1）
 */
function findDateColumn(sheet, dateObj) {
  const firstRow = sheet.getRange('1:1').getValues()[0];

  const targetDateStr = Utilities.formatDate(dateObj, 'Asia/Tokyo', 'yyyy/M/d');

  for (let i = 1; i < firstRow.length; i++) { // B列（index 1）から開始
    const cellValue = firstRow[i];
    if (!cellValue) continue;

    let cellDateStr = '';

    if (cellValue instanceof Date) {
      cellDateStr = Utilities.formatDate(cellValue, 'Asia/Tokyo', 'yyyy/M/d');
    } else {
      cellDateStr = cellValue.toString();
    }

    if (cellDateStr === targetDateStr) {
      return i + 1; // 1-indexed
    }
  }

  return -1;
}

/**
 * コンフリクトを上書き
 * @param {Array} conflicts - コンフリクトの配列
 */
function overwriteConflicts(conflicts) {
  conflicts.forEach(conflict => {
    const cell = conflict.sheet.getRange(conflict.row, conflict.col);
    cell.setValue(conflict.newValue);
    Logger.log(`Overwritten: ${conflict.item.cast_name} ${conflict.item.date} ${conflict.currentValue} -> ${conflict.newValue}`);
  });
}

/**
 * ログをスプレッドシートに保存
 * @param {Array} logs - ログ配列
 */
function saveLogsToSheet(logs) {
  try {
    const spreadsheetId = getConfig(CONFIG_KEYS.SPREADSHEET_ID);
    const ss = SpreadsheetApp.openById(spreadsheetId);
    
    // 「ログ」シートを取得または作成
    let logSheet = ss.getSheetByName('ログ');
    if (!logSheet) {
      logSheet = ss.insertSheet('ログ');
      // ヘッダー行を設定
      logSheet.getRange(1, 1, 1, 3).setValues([['日時', 'ログ', '詳細']]);
      logSheet.getRange(1, 1, 1, 3).setFontWeight('bold');
    }
    
    // 現在の日時
    const now = new Date();
    const timestamp = Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss');
    
    // ログを1行にまとめる（長すぎる場合は切り詰め）
    const logText = logs.join('\n');
    const maxLength = 50000; // セルの最大文字数制限
    const truncatedLogText = logText.length > maxLength 
      ? logText.substring(0, maxLength) + '\n... (truncated)'
      : logText;
    
    // 最後の行に追加
    const lastRow = logSheet.getLastRow();
    logSheet.getRange(lastRow + 1, 1, 1, 3).setValues([[timestamp, '実行ログ', truncatedLogText]]);
    
    // 最新1000行のみ保持（パフォーマンスのため）
    if (lastRow > 1000) {
      logSheet.deleteRows(2, lastRow - 1000);
    }
    
    Logger.log('Logs saved to sheet successfully');
  } catch (error) {
    // エラーをログに記録（ログ保存自体が失敗してもメイン処理に影響しない）
    const errorMsg = 'Error saving logs to sheet: ' + error.toString();
    Logger.log(errorMsg);
    // エラー情報をログ配列に追加（Vercelログで確認できるように）
    logs.push('WARNING: Failed to save logs to sheet: ' + error.toString());
    // エラーを再スローしない（メイン処理を継続）
  }
}

/**
 * テスト用: シート構造確認
 */
function testSheetStructure() {
  const spreadsheetId = getConfig(CONFIG_KEYS.SPREADSHEET_ID);
  const ss = SpreadsheetApp.openById(spreadsheetId);

  Logger.log('=== スプレッドシート構造確認 ===');
  Logger.log('ブック名: ' + ss.getName());

  const sheets = ss.getSheets();
  Logger.log('シート数: ' + sheets.length);

  sheets.forEach(sheet => {
    Logger.log(`シート名: ${sheet.getName()}`);
  });

  // 11月シートを確認
  const sheet = ss.getSheetByName('11');
  if (!sheet) {
    Logger.log('11月シートが見つかりません');
    return;
  }

  // A列のキャスト名を確認
  Logger.log('=== キャスト名一覧 ===');
  const aColumn = sheet.getRange('A:A').getValues();
  for (let i = 1; i < 20 && i < aColumn.length; i++) {
    const value = aColumn[i][0];
    if (!value) break;
    Logger.log(`A${i + 1}: ${value}`);
  }

  // 1行目の日付を確認
  Logger.log('=== 日付一覧（1行目） ===');
  const firstRow = sheet.getRange('1:1').getValues()[0];
  for (let i = 1; i < 10 && i < firstRow.length; i++) {
    const value = firstRow[i];
    if (!value) break;
    Logger.log(`列${i + 1}: ${value}`);
  }
}
