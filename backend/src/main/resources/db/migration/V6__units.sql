-- V6: Units (branches) belonging to a shop. Max 4 per shop enforced in service layer.

CREATE TABLE units (
    id         BIGSERIAL PRIMARY KEY,
    shop_id    BIGINT       NOT NULL,
    name       VARCHAR(120) NOT NULL,
    active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_unit_shop FOREIGN KEY (shop_id) REFERENCES shops (id) ON DELETE CASCADE,
    CONSTRAINT ux_unit_shop_name UNIQUE (shop_id, name)
);

CREATE INDEX ix_units_shop ON units (shop_id);