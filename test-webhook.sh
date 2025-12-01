#!/bin/bash

# Webhook テストスクリプト
WEBHOOK_URL="https://script.google.com/macros/s/AKfycbyS6LLgOAc0to7O6iArAYtHsQMK4KT2TJQ_gj6h7TGKw_srvcX10bpnw0KirVcax6hx/exec"

echo "=== Webhook テスト ==="
echo ""
echo "1. GET テスト (ステータス確認)"
curl -sL "$WEBHOOK_URL"
echo -e "\n"

echo "2. POST テスト (空イベント)"
curl -sL -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{"events":[]}'
echo -e "\n"

echo "3. POST テスト (テキストメッセージ)"
curl -sL -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [{
      "type": "message",
      "replyToken": "test-token-12345",
      "source": {"userId": "U1234567890abcdef"},
      "message": {
        "type": "text",
        "id": "test-msg-id",
        "text": "ななほ 11/21 21-LAST"
      }
    }]
  }'
echo ""
