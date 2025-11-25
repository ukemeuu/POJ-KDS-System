# Database Schema Design

Recommended Database: **PostgreSQL** (via Supabase or Neon) or **MongoDB**.
Below is a relational schema design suitable for PostgreSQL / Prisma.

## Tables

### 1. `orders`
Stores the core order information.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, Default: uuid() | Unique Order ID |
| `order_number` | VARCHAR(50) | NOT NULL | Display ID (e.g., #101) |
| `source` | VARCHAR(20) | NOT NULL | 'POS', 'UberEats', 'Glovo' |
| `type` | VARCHAR(20) | NOT NULL | 'Dine-in', 'Delivery', 'Pickup' |
| `status` | VARCHAR(20) | Default: 'Pending' | Current status |
| `created_at` | TIMESTAMP | Default: NOW() | Order placement time |
| `expected_prep_time` | INTEGER | NOT NULL | In minutes |
| `chef_id` | UUID | FK -> users.id | Assigned Chef |
| `completed_at` | TIMESTAMP | NULL | Time of completion |

### 2. `order_items`
Individual items within an order.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Unique Item ID |
| `order_id` | UUID | FK -> orders.id | Parent Order |
| `name` | VARCHAR(100) | NOT NULL | Item Name (e.g., Jollof Rice) |
| `quantity` | INTEGER | NOT NULL | Count |
| `notes` | TEXT | NULL | Special instructions |

### 3. `users` (Staff)
Chefs and Admin users.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | User ID |
| `name` | VARCHAR(100) | NOT NULL | Display Name |
| `role` | VARCHAR(20) | 'Chef', 'Admin' | Permission level |
| `pin_code` | VARCHAR(4) | Encrypted | Simple login PIN |

### 4. `prep_times` (Config)
Configuration for default prep times.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `item_name` | VARCHAR(100) | PK | Item Name |
| `minutes` | INTEGER | NOT NULL | Default prep time |

## Relationships
- `orders` 1:N `order_items`
- `users` 1:N `orders` (as Chef)

## Indexes
- Index on `orders(status)` for fast board filtering.
- Index on `orders(created_at)` for reporting.
