-- V1__Create_courses_and_prerequisites_tables.sql

-- Create the main 'courses' table
CREATE TABLE courses (
                         id BIGSERIAL PRIMARY KEY,
                         course_code VARCHAR(255) NOT NULL UNIQUE,
                         title VARCHAR(255) NOT NULL,
                         description TEXT,
                         credit_unit INT NOT NULL,
                         department VARCHAR(255) NOT NULL,
                         academic_level INT NOT NULL,
                         semester VARCHAR(255) NOT NULL CHECK (semester IN ('FIRST', 'SECOND')),
                         course_type VARCHAR(255) NOT NULL CHECK (course_type IN ('CORE', 'ELECTIVE')),
                         created_at TIMESTAMP WITHOUT TIME ZONE,
                         updated_at TIMESTAMP WITHOUT TIME ZONE
);

-- Create the 'course_prerequisites' join table
CREATE TABLE course_prerequisites (
                                      course_id BIGINT NOT NULL,
                                      prerequisite_id BIGINT NOT NULL,
                                      PRIMARY KEY (course_id, prerequisite_id),
                                      CONSTRAINT fk_course FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE,
                                      CONSTRAINT fk_prerequisite FOREIGN KEY(prerequisite_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Optional: Add indexes for better query performance
CREATE INDEX idx_course_prerequisites_course_id ON course_prerequisites(course_id);
CREATE INDEX idx_course_prerequisites_prereq_id ON course_prerequisites(prerequisite_id);