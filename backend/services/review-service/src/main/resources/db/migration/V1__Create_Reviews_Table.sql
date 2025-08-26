
CREATE TABLE reviews (
                         id BIGSERIAL PRIMARY KEY,
                         user_id BIGINT NOT NULL,
                         course_id BIGINT NOT NULL,

    -- Rating from 1 to 5
                         rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),

                         comment TEXT,

                         created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
                         updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,

    -- Ensures a student can only review the same course once
                         CONSTRAINT uk_user_course_review UNIQUE (user_id, course_id)
);

-- Add indexes for faster queries
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_course_id ON reviews(course_id);