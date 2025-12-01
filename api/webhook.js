/**
 * LINE Webhook Proxy for Google Apps Script
 *
 * LINEからのWebhookを受け取り、GASに転送するプロキシ関数
 * Vercel Serverless Function
 */

const crypto = require('crypto');

// 環境変数から設定を取得
const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const GAS_WEBHOOK_URL = process.env.GAS_WEBHOOK_URL;

/**
 * リクエストボディを文字列として取得
 */
async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      resolve(buffer);
    });
    req.on('error', reject);
  });
}

/**
 * LINE署名検証
 */
function verifySignature(body, signature) {
  if (!CHANNEL_SECRET) {
    console.error('LINE_CHANNEL_SECRET is not set');
    return false;
  }

  const bodyBuffer = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const hash = crypto
    .createHmac('sha256', CHANNEL_SECRET)
    .update(bodyBuffer)
    .digest('base64');

  return hash === signature;
}

/**
 * Vercel Serverless Function Handler
 */
module.exports = async (req, res) => {
  console.log('=== Environment Variables Debug ===');
  console.log('VERCEL_ENV:', process.env.VERCEL_ENV);
  console.log('NODE_ENV:', process.env.NODE_ENV);
  console.log('Env presence:', {
    GAS_WEBHOOK_URL: !!GAS_WEBHOOK_URL,
    LINE_CHANNEL_SECRET: !!CHANNEL_SECRET
  });
  console.log('===================================');

  console.log('Received webhook request');
  console.log('Method:', req.method);

  // POSTメソッドのみ受け付け
  if (req.method !== 'POST') {
    console.log('Invalid method:', req.method);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 環境変数チェック
  if (!GAS_WEBHOOK_URL || !CHANNEL_SECRET) {
    console.error('Missing environment variables:', {
      GAS_WEBHOOK_URL: !!GAS_WEBHOOK_URL,
      CHANNEL_SECRET: !!CHANNEL_SECRET
    });
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  try {
    // 生のボディを取得（署名検証のため）
    const rawBody = await getRawBody(req);
    const bodyString = rawBody.toString('utf8');
    const signature = req.headers['x-line-signature'];

    console.log('Raw body length:', rawBody.length);
    console.log('Signature present:', !!signature);
    console.log('Body preview:', bodyString.substring(0, 200) + '...');
    console.log('CHANNEL_SECRET configured:', CHANNEL_SECRET ? `Yes (length: ${CHANNEL_SECRET.length} )` : 'No');

    // 署名検証
    if (!signature || !verifySignature(rawBody, signature)) {
      console.error('Invalid signature');
      console.error('Expected signature would be generated from body length:', rawBody.length);
      // LINEの仕様により、署名検証失敗でも200を返す
      return res.status(200).json({ status: 'ok', message: 'Invalid signature' });
    }

    console.log('✓ Signature verified successfully');

    // ボディをパース
    const bodyObj = JSON.parse(bodyString);
    const events = bodyObj.events || [];
    console.log('Events count:', events.length);

    // イベント詳細をログ
    events.forEach((event, index) => {
      console.log(`Event ${index}:`, {
        type: event.type,
        messageType: event.message?.type,
        text: event.message?.text,
        timestamp: event.timestamp,
        source: event.source
      });
    });

    // イベントがある場合のみGASに転送（LINEレスポンス前に実行）
    if (events.length > 0 && GAS_WEBHOOK_URL) {
      console.log('Forwarding to GAS:', GAS_WEBHOOK_URL);

      try {
        // node-fetchを動的にインポート（Vercelでは利用可能）
        const fetch = (await import('node-fetch')).default;

        const gasResponse = await fetch(GAS_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Line-Signature': signature, // GASに署名を転送（参考用）
          },
          body: bodyString,
        });

        console.log('GAS response status:', gasResponse.status);
        const gasData = await gasResponse.text();
        console.log('GAS response body:', gasData);

        if (!gasResponse.ok) {
          console.error('GAS returned error status:', gasResponse.status);
        }
      } catch (error) {
        console.error('Error forwarding to GAS:', error.message);
        console.error('Error stack:', error.stack);
      }
    } else {
      console.log('No events to forward (verification request)');
    }

    // LINEに即座に200を返す
    return res.status(200).json({ status: 'ok' });

  } catch (error) {
    console.error('Webhook error:', error);
    console.error('Error stack:', error.stack);
    // エラーでも200を返す（LINEの仕様）
    return res.status(200).json({ status: 'error', message: error.message });
  }
};
