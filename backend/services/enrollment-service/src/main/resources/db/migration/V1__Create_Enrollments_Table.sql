-- File: enrollment-service/src/main/resources/db/migration/V1__Create_Enrollments_Table.sql

CREATE TABLE enrollments (
                             id BIGSERIAL PRIMARY KEY,

    -- CORRECTED: Standardized to use 'user_id'
                             user_id BIGINT NOT NULL,

                             course_id BIGINT NOT NULL,

                             status VARCHAR(255) NOT NULL CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'COMPLETED', 'WITHDRAWN')),

                             grade VARCHAR(255) CHECK (grade IN ('A', 'B', 'C', 'D', 'E', 'F')),

                             comment TEXT,

                             enrolled_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
                             updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,

    -- CORRECTED: Constraint updated to use 'user_id' and renamed for clarity
                             CONSTRAINT uk_user_course UNIQUE (user_id, course_id)
);

-- CORRECTED: Index name updated to reflect the column change
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_status ON enrollments(status);
