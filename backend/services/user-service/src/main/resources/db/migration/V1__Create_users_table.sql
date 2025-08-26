-- V1__Create_Users_Table.sql

CREATE TABLE users (
                       id BIGSERIAL PRIMARY KEY,
                       username VARCHAR(255) NOT NULL UNIQUE,
                       email VARCHAR(255) NOT NULL UNIQUE,
                       password VARCHAR(255) NOT NULL,
                       first_name VARCHAR(255),
                       last_name VARCHAR(255),
                       matriculation_number VARCHAR(255) UNIQUE,

    -- The user's role in the system
                       role VARCHAR(255) NOT NULL CHECK (role IN ('STUDENT', 'ADMIN')),

    -- The student's current academic level, stored as an integer (e.g., 100, 200)
                       academic_level INT,


    -- The student's current semester
                       semester VARCHAR(255) CHECK (semester IN ('FIRST', 'SECOND')),

                       current_academic_year VARCHAR(255),

                       created_at TIMESTAMP WITHOUT TIME ZONE,
                       updated_at TIMESTAMP WITHOUT TIME ZONE
);

-- Add indexes for faster lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_matriculation_number ON users(matriculation_number);