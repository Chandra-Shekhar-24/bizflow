-- V5: Shops, OTP codes, and shop linkage on users
-- Additive only: existing users rows keep shop_id = NULL and continue to work.

CREATE TABLE shops (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    category      VARCHAR(60)  NOT NULL,
    owner_user_id BIGINT       NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX ux_shops_name ON shops (LOWER(name));

CREATE TABLE otp_codes (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       NOT NULL,
    code       VARCHAR(10)  NOT NULL,
    expires_at TIMESTAMP    NOT NULL,
    used       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_otp_user_unused ON otp_codes (user_id) WHERE used = FALSE;

ALTER TABLE users
    ADD COLUMN shop_id BIGINT NULL;

ALTER TABLE users
    ADD CONSTRAINT fk_users_shop FOREIGN KEY (shop_id) REFERENCES shops (id) ON DELETE SET NULL;

-- Owner linkage (nullable because shop is created first, then owner user is updated)
ALTER TABLE shops
    ADD CONSTRAINT fk_shop_owner FOREIGN KEY (owner_user_id) REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX ix_users_shop ON users (shop_id);