/**
 * PostbackHandler.gs
 * Postback イベント処理
 */

/**
 * Postback イベントハンドラ
 * @param {Object} event - LINE イベント
 */
function handlePostbackEvent(event) {
  const data = JSON.parse(event.postback.data);
  const replyToken = event.replyToken;
  const userId = event.source.userId;

  Logger.log('Postback data: ' + JSON.stringify(data));

  try {
    switch (data.type) {
      case 'confirm_single':
        handleConfirmSingle(replyToken, data.sessionId, data.index);
        break;

      case 'edit_single':
        handleEditSingle(replyToken, data.sessionId, data.index);
        break;

      case 'cancel_single':
        handleCancelSingle(replyToken, data.sessionId);
        break;

      case 'confirm_all':
        handleConfirmAll(replyToken, userId, data.sessionId);
        break;

      case 'confirm_step':
        handleConfirmStep(replyToken, data.sessionId, data.index);
        break;

      case 'cancel_all':
        handleCancelAll(replyToken, data.sessionId);
        break;

      case 'overwrite_all':
        handleOverwriteAll(replyToken, data.sessionId);
        break;

      case 'overwrite_step':
        handleOverwriteStep(replyToken, data.sessionId, data.index);
        break;

      case 'overwrite_cancel':
        handleOverwriteCancel(replyToken, data.sessionId);
        break;

      case 'overwrite_confirmed_single':
        handleOverwriteConfirmedSingle(replyToken, data.sessionId, data.index);
        break;

      case 'overwrite_single_confirm':
        handleOverwriteSingleConfirm(replyToken, data.sessionId, data.index);
        break;

      default:
        Logger.log('Unknown postback type: ' + data.type);
    }

  } catch (error) {
    Logger.log('Error in handlePostbackEvent: ' + error.toString());
    replyMessage(replyToken, [{
      type: 'text',
      text: 'エラーが発生しました。もう一度お試しください。'
    }]);
  }
}

/**
 * 単一件確認: OK登録
 */
function handleConfirmSingle(replyToken, sessionId, index) {
  const session = getSession(sessionId);
  const item = session.items[index];

  const result = registerShiftsToSheet([item]);

  if (result.conflicts.length > 0) {
    // コンフリクトあり
    const conflict = result.conflicts[0];
    const message = `既に値が入っています。\n\nキャスト: ${item.cast_name}\n日付: ${item.date}\n現在: ${conflict.currentValue}\n新: ${item.cell_value}\n\n上書きしますか?`;

    const actions = [
      {
        type: 'postback',
        label: '上書きする',
        data: JSON.stringify({
          type: 'overwrite_confirmed_single',
          sessionId: sessionId,
          index: index
        })
      },
      {
        type: 'postback',
        label: 'キャンセル',
        data: JSON.stringify({
          type: 'cancel_single',
          sessionId: sessionId
        })
      }
    ];

    // コンフリクト情報をセッションに保存
    updateSession(sessionId, { conflicts: result.conflicts });

    replyMessage(replyToken, [{
      type: 'template',
      altText: '上書き確認',
      template: {
        type: 'buttons',
        text: message,
        actions: actions
      }
    }]);

  } else {
    // 登録成功
    deleteSession(sessionId);
    replyMessage(replyToken, [{
      type: 'text',
      text: `✓ シフトを登録しました\n${item.cast_name} ${item.date} ${item.cell_value}`
    }]);
  }
}

/**
 * 単一件: 内容を修正する
 */
function handleEditSingle(replyToken, sessionId, index) {
  replyMessage(replyToken, [{
    type: 'text',
    text: '修正後の内容をテキストで送ってください。\n例: ななほ 11/21 21-LAST'
  }]);

  // セッションを修正モードに更新
  updateSession(sessionId, { status: 'editing', editingIndex: index });
}

/**
 * 単一件: 今回は登録しない
 */
function handleCancelSingle(replyToken, sessionId) {
  deleteSession(sessionId);
  replyMessage(replyToken, [{
    type: 'text',
    text: 'キャンセルしました。'
  }]);
}

/**
 * 複数件: 全部まとめて登録
 */
function handleConfirmAll(replyToken, userId, sessionId) {
  const session = getSession(sessionId);
  const items = session.items;

  const result = registerShiftsToSheet(items);

  if (result.conflicts.length > 0) {
    // コンフリクトあり
    let message = '一部のセルには既に値が入っています。\n上書きしてよいですか?\n\n';

    result.conflicts.forEach(conflict => {
      message += `• ${conflict.item.cast_name}/${conflict.item.date} 現在:${conflict.currentValue} → 新:${conflict.newValue}\n`;
    });

    const actions = [
      {
        type: 'postback',
        label: '全部上書きする',
        data: JSON.stringify({
          type: 'overwrite_all',
          sessionId: sessionId
        })
      },
      {
        type: 'postback',
        label: '1件ずつ確認する',
        data: JSON.stringify({
          type: 'overwrite_step',
          sessionId: sessionId,
          index: 0
        })
      },
      {
        type: 'postback',
        label: '今回は上書きしない',
        data: JSON.stringify({
          type: 'overwrite_cancel',
          sessionId: sessionId
        })
      }
    ];

    // コンフリクト情報をセッションに保存
    updateSession(sessionId, { conflicts: result.conflicts });

    replyMessage(replyToken, [{
      type: 'template',
      altText: '上書き確認',
      template: {
        type: 'buttons',
        text: message,
        actions: actions
      }
    }]);

  } else {
    // 全て登録成功
    deleteSession(sessionId);
    replyMessage(replyToken, [{
      type: 'text',
      text: `✓ ${result.success.length}件のシフトを登録しました`
    }]);
  }
}

/**
 * 複数件: 1件ずつ確認して登録
 */
function handleConfirmStep(replyToken, sessionId, index) {
  const session = getSession(sessionId);
  const item = session.items[index];

  // 単一件として処理
  handleConfirmSingle(replyToken, sessionId, index);

  // 次の件があれば続行フラグを立てる
  if (index + 1 < session.items.length) {
    updateSession(sessionId, { status: 'confirming_step', currentIndex: index + 1 });
  }
}

/**
 * 複数件: 今回は登録しない
 */
function handleCancelAll(replyToken, sessionId) {
  deleteSession(sessionId);
  replyMessage(replyToken, [{
    type: 'text',
    text: 'キャンセルしました。'
  }]);
}

/**
 * 上書き: 全部上書きする
 */
function handleOverwriteAll(replyToken, sessionId) {
  const session = getSession(sessionId);
  const conflicts = session.conflicts;

  overwriteConflicts(conflicts);

  deleteSession(sessionId);
  replyMessage(replyToken, [{
    type: 'text',
    text: `✓ ${conflicts.length}件のシフトを上書きしました`
  }]);
}

/**
 * 上書き: 1件ずつ確認する
 */
function handleOverwriteStep(replyToken, sessionId, index) {
  const session = getSession(sessionId);
  const conflicts = session.conflicts;

  if (index >= conflicts.length) {
    deleteSession(sessionId);
    replyMessage(replyToken, [{
      type: 'text',
      text: '全ての確認が完了しました。'
    }]);
    return;
  }

  const conflict = conflicts[index];
  const message = `${conflict.item.cast_name}/${conflict.item.date}\n現在:${conflict.currentValue}\n新:${conflict.newValue}\n\n上書きしますか?`;

  const actions = [
    {
      type: 'postback',
      label: '上書きする',
      data: JSON.stringify({
        type: 'overwrite_single_confirm',
        sessionId: sessionId,
        index: index
      })
    },
    {
      type: 'postback',
      label: 'スキップ',
      data: JSON.stringify({
        type: 'overwrite_step',
        sessionId: sessionId,
        index: index + 1
      })
    },
    {
      type: 'postback',
      label: 'キャンセル',
      data: JSON.stringify({
        type: 'overwrite_cancel',
        sessionId: sessionId
      })
    }
  ];

  replyMessage(replyToken, [{
    type: 'template',
    altText: '上書き確認',
    template: {
      type: 'buttons',
      text: message,
      actions: actions
    }
  }]);
}

/**
 * 上書き: 今回は上書きしない
 */
function handleOverwriteCancel(replyToken, sessionId) {
  deleteSession(sessionId);
  replyMessage(replyToken, [{
    type: 'text',
    text: '上書きをキャンセルしました。'
  }]);
}

/**
 * 単一件の上書き確認済み（コンフリクト解決）
 */
function handleOverwriteConfirmedSingle(replyToken, sessionId, index) {
  const session = getSession(sessionId);
  const conflicts = session.conflicts;

  if (conflicts && conflicts.length > 0) {
    // コンフリクトを上書き
    overwriteConflicts(conflicts);

    deleteSession(sessionId);
    replyMessage(replyToken, [{
      type: 'text',
      text: `✓ シフトを上書きしました\n${conflicts[0].item.cast_name} ${conflicts[0].item.date} ${conflicts[0].newValue}`
    }]);
  } else {
    replyMessage(replyToken, [{
      type: 'text',
      text: 'エラー: コンフリクト情報が見つかりません。'
    }]);
  }
}

/**
 * 1件ずつ確認時の上書き実行
 */
function handleOverwriteSingleConfirm(replyToken, sessionId, index) {
  const session = getSession(sessionId);
  const conflicts = session.conflicts;

  if (!conflicts || index >= conflicts.length) {
    replyMessage(replyToken, [{
      type: 'text',
      text: 'エラー: コンフリクト情報が見つかりません。'
    }]);
    return;
  }

  // 該当のコンフリクトを上書き
  const conflict = conflicts[index];
  overwriteConflicts([conflict]);

  // 次の件があるか確認
  if (index + 1 < conflicts.length) {
    // 次の件を表示
    handleOverwriteStep(replyToken, sessionId, index + 1);
  } else {
    // 全て完了
    deleteSession(sessionId);
    replyMessage(replyToken, [{
      type: 'text',
      text: '✓ 全ての確認が完了しました。'
    }]);
  }
}

/**
 * Code.gs に追加: Postback イベントの処理を追加
 */
function handleEventWithPostback(event) {
  if (event.type === 'postback') {
    handlePostbackEvent(event);
  } else if (event.type === 'message') {
    // 既存のメッセージ処理
    handleEvent(event);
  }
}
