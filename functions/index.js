/**
 * LINE Webhook Proxy for Google Apps Script
 *
 * LINEからのWebhookを受け取り、GASに転送するプロキシ関数
 * 302リダイレクト問題を回避
 */

const functions = require('@google-cloud/functions-framework');
const axios = require('axios');
const crypto = require('crypto');

// 環境変数から設定を取得
const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const GAS_WEBHOOK_URL = process.env.GAS_WEBHOOK_URL;

/**
 * LINE署名検証
 */
function verifySignature(body, signature) {
  if (!CHANNEL_SECRET) {
    console.error('LINE_CHANNEL_SECRET is not set');
    return false;
  }

  const hash = crypto
    .createHmac('sha256', CHANNEL_SECRET)
    .update(body)
    .digest('base64');

  return hash === signature;
}

/**
 * GASにリクエストを転送（バックグラウンド実行）
 */
async function forwardToGAS(body) {
  try {
    console.log('Forwarding to GAS:', GAS_WEBHOOK_URL);

    const response = await axios.post(GAS_WEBHOOK_URL, body, {
      headers: {
        'Content-Type': 'application/json',
      },
      maxRedirects: 5, // リダイレクトを追従
      timeout: 30000,  // 30秒タイムアウト
    });

    console.log('GAS response:', response.status, response.data);
    return response.data;

  } catch (error) {
    console.error('Error forwarding to GAS:', error.message);
    if (error.response) {
      console.error('GAS error response:', error.response.status, error.response.data);
    }
    throw error;
  }
}

/**
 * Webhook エンドポイント
 */
functions.http('lineWebhook', async (req, res) => {
  console.log('Received webhook request');

  // POSTメソッドのみ受け付け
  if (req.method !== 'POST') {
    console.log('Invalid method:', req.method);
    return res.status(405).send('Method Not Allowed');
  }

  try {
    // リクエストボディを取得
    const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const signature = req.headers['x-line-signature'];

    console.log('Request body length:', body.length);
    console.log('Signature present:', !!signature);

    // 署名検証
    if (!signature || !verifySignature(body, signature)) {
      console.error('Invalid signature');
      // LINEの仕様により、署名検証失敗でも200を返す
      return res.status(200).json({ status: 'ok', message: 'Invalid signature' });
    }

    console.log('Signature verified');

    // LINEに即座に200を返す（3秒タイムアウト回避）
    res.status(200).json({ status: 'ok' });

    // バックグラウンドでGASに転送
    const bodyObj = JSON.parse(body);
    console.log('Events count:', bodyObj.events?.length || 0);

    // イベントがある場合のみGASに転送
    if (bodyObj.events && bodyObj.events.length > 0) {
      // await せずにバックグラウンドで実行
      forwardToGAS(bodyObj).catch(error => {
        console.error('Background forward error:', error.message);
      });
    } else {
      console.log('No events to forward (verification request)');
    }

  } catch (error) {
    console.error('Webhook error:', error);
    // エラーでも200を返す（LINEの仕様）
    res.status(200).json({ status: 'error', message: error.message });
  }
});
