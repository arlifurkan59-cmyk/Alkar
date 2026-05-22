## Alkar Boxing - Local Setup (Supabase)

### 1. Environment

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Set these required values in `.env.local`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### 2. Create table in Supabase

Open Supabase SQL Editor and run:

```sql
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  fee_amount NUMERIC(12, 2) NOT NULL CHECK (fee_amount > 0),
  payment_type TEXT NOT NULL CHECK (payment_type IN ('monthly', 'full')),
  last_payment_date DATE NOT NULL,
  total_collected NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_created_at ON members (created_at DESC);

CREATE TABLE IF NOT EXISTS quota_settings (
  group_key TEXT PRIMARY KEY CHECK (group_key IN ('crossfit', 'boxing', 'private-lesson')),
  group_name TEXT NOT NULL,
  total_capacity INTEGER NOT NULL CHECK (total_capacity > 0),
  filled_count INTEGER NOT NULL CHECK (filled_count >= 0 AND filled_count <= total_capacity)
);

INSERT INTO quota_settings (group_key, group_name, total_capacity, filled_count)
VALUES
  ('crossfit', 'Crossfit', 18, 14),
  ('boxing', 'Boks Grubu', 12, 9),
  ('private-lesson', 'Özel Ders', 8, 5)
ON CONFLICT (group_key) DO NOTHING;
```

### 3. Run the app

```bash
npm install
npm run dev
```

Open: `http://localhost:3000`

### 4. Admin Login

- Username: `togan` (or `ADMIN_USERNAME` in `.env.local`)
- Password: `1234` (or `ADMIN_PASSWORD` in `.env.local`)

### Useful Commands

```bash
npm run dev
npm run build
npm run lint
```
