-- V1: Baseline migration.
-- Existing schema was created by Hibernate before Flyway was introduced.
-- spring.flyway.baseline-on-migrate=true + baseline-version=0 marks the
-- current schema as version 0, so subsequent V2+ migrations apply cleanly.
SELECT 1;