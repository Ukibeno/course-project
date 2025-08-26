-- V5__Insert_initial_data.sql

-- Insert a sample admin user
INSERT INTO users (
    username,
    email,
    first_name,
    last_name,
    password,
    role,
    created_at,
    updated_at
) VALUES (
             'admin',
             'admin@admin.com',
             'System',
             'Admin',
             '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
             'ADMIN', -- CORRECTED: The UserRole enum has been updated to ROLE_ADMIN
             CURRENT_TIMESTAMP,
             CURRENT_TIMESTAMP
         );


-- Insert a sample student user
INSERT INTO users (
    username,
    email,
    first_name,
    last_name,
    password,
    role,
    academic_level,
    current_academic_year,
    matriculation_number,
    semester,
    created_at,
    updated_at
) VALUES (
             'johndoe',
             'johndoe@student.com',
             'John',
             'Doe',
             -- CORRECTED: Use a valid BCrypt hash for 'password123'
             '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
             'STUDENT', -- CORRECTED: The UserRole enum has 'STUDENT'
             100, -- CORRECTED: Use a valid AcademicLevel enum
             '2024-2025',
             'SCI20CSC009', -- Corrected the matriculation number
             'FIRST',
             CURRENT_TIMESTAMP,
             CURRENT_TIMESTAMP
         );

