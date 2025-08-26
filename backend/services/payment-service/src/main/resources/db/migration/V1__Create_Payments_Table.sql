-- File: payment-service/src/main/resources/db/migration/V1__Create_Payments_Table.sql

CREATE TABLE payments (
                          id BIGSERIAL PRIMARY KEY,

                          payment_id VARCHAR(255) NOT NULL UNIQUE,

    -- CORRECTED: Standardized to use 'user_id' as the foreign key
                          user_id BIGINT NOT NULL,

    -- Payment Details: A snapshot of what the payment was for
                          academic_level INTEGER NOT NULL CHECK (academic_level IN (100, 200, 300, 400, 500)),
                          semester VARCHAR(50) NOT NULL CHECK (semester IN ('FIRST', 'SECOND')),
                          amount BIGINT NOT NULL CHECK (amount > 0),
                          currency VARCHAR(10) NOT NULL,

                          status VARCHAR(255) NOT NULL CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),

                          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
                          paid_at TIMESTAMP WITHOUT TIME ZONE,

                          stripe_payment_intent_id VARCHAR(255) UNIQUE
);

-- CORRECTED: Index name updated to reflect the column change
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_stripe_intent_id ON payments(stripe_payment_intent_id);
CREATE INDEX idx_payments_user_academic_session ON payments(user_id, academic_level, semester, status);
CREATE INDEX idx_payments_created_at ON payments(created_at);
