-- Add additional lead details for better tracking and Google Sheets sync

-- Add phone number
ALTER TABLE leads ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- Add country
ALTER TABLE leads ADD COLUMN IF NOT EXISTS country TEXT;

-- Add product name (extracted from strategy)
ALTER TABLE leads ADD COLUMN IF NOT EXISTS product_name TEXT;

-- Add product type (brief understanding from strategy)
ALTER TABLE leads ADD COLUMN IF NOT EXISTS product_type TEXT;

-- Add indexes for new columns
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone_number);
CREATE INDEX IF NOT EXISTS idx_leads_country ON leads(country);
