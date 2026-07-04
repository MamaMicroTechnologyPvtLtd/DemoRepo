-- Customer Dashboard — PostgreSQL schema
-- Translated from the provided MySQL definition. Column names are kept
-- exactly as supplied (including original spellings qualiity / adddress /
-- adhar_number) so this stays compatible with an existing database.

CREATE TABLE IF NOT EXISTS customers (
    id                  SERIAL PRIMARY KEY,
    customer_id         VARCHAR(200),
    first_name          VARCHAR(200),
    last_name           VARCHAR(200),
    customer_gst        VARCHAR(200),
    bank_account_number VARCHAR(200),
    qualiity            VARCHAR(200),
    email               VARCHAR(200),
    adddress            VARCHAR(200),
    street              VARCHAR(200),
    city                VARCHAR(200),
    country             VARCHAR(200),
    previous_zone       VARCHAR(200),
    current_zone        VARCHAR(200),
    landline            VARCHAR(200),
    mobile_num          VARCHAR(200),
    alt_mobile          VARCHAR(200),
    pan_no              VARCHAR(200),
    adhar_number        VARCHAR(200),
    customer_type       VARCHAR(200),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at          BIGINT,
    sub_ward_id         INTEGER,
    latitude            TEXT,
    longitude           TEXT,
    sub_customer_type   TEXT,
    remark              TEXT,
    status              VARCHAR(200),
    remarks             TEXT,
    updated_by          VARCHAR(200)
);

-- Helpful indexes for the dashboard's common filters / searches.
CREATE INDEX IF NOT EXISTS idx_customers_deleted_at    ON customers (deleted_at);
CREATE INDEX IF NOT EXISTS idx_customers_status        ON customers (status);
CREATE INDEX IF NOT EXISTS idx_customers_customer_type ON customers (customer_type);
CREATE INDEX IF NOT EXISTS idx_customers_city          ON customers (city);

-- Keep updated_at fresh on every UPDATE (equivalent to MySQL's
-- ON UPDATE CURRENT_TIMESTAMP).
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_customers_updated_at ON customers;
CREATE TRIGGER trg_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
