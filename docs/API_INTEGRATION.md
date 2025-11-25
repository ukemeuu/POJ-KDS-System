# API Integration Guide (Uber Eats / Glovo / Bolt-Food)

This document outlines the strategy for integrating external delivery platforms into the Pot of Jollof KDS.

## Overview
To unify orders from multiple platforms (Uber Eats, Glovo, Bolt Food), we recommend using a **Webhook** approach or a **Middleware Aggregator**.

### 1. Webhook Integration (Recommended)
Most platforms provide webhooks to notify your system when a new order is placed.

#### Endpoint Structure
Create a unified endpoint: `POST /api/webhooks/orders`

#### Payload Normalization
You need to normalize the incoming payloads into your internal `Order` format.

**Example Uber Eats Payload:**
```json
{
  "event_type": "orders.notification",
  "resource_href": "https://api.uber.com/v1/eats/orders/12345"
}
```
*Action*: Fetch full order details using the resource URL.

**Example Glovo Payload:**
```json
{
  "order_id": "GLV-123",
  "products": [...]
}
```

### 2. Middleware Aggregator Service
If direct integration is too complex, use an aggregator service like **Otter** or **Deliverect**. They provide a single API for all delivery channels.

## Proposed API Structure for Direct Integration

### `POST /api/integrations/uber-eats`
- **Auth**: Verify `X-Uber-Signature`.
- **Logic**: 
  1. Receive webhook.
  2. Fetch order details from Uber API.
  3. Map to `Order` interface.
  4. Save to DB.
  5. Push to KDS via Websocket.

### `POST /api/integrations/glovo`
- **Auth**: Verify HMAC signature.
- **Logic**: Parse payload directly (Glovo sends details in webhook).

### `POST /api/integrations/bolt`
- **Auth**: API Key validation.
- **Logic**: Similar mapping process.

## Data Mapping Table

| Internal Field | Uber Eats | Glovo | Bolt Food |
|---|---|---|---|
| `orderNumber` | `display_id` | `order_code` | `order_id` |
| `type` | "Delivery" | "Delivery" | "Delivery" |
| `items` | `cart.items` | `products` | `items` |
| `notes` | `special_instructions` | `attributes` | `comment` |

## Security Checklist
- [ ] Validate all webhook signatures.
- [ ] Use HTTPS only.
- [ ] Implement rate limiting.
- [ ] Log raw payloads for debugging.
