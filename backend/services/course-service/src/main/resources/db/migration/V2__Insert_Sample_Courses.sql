-- V2__Insert_Sample_Courses.sql

-- Insert sample courses for various departments and levels.

-- Computer Science Courses (IDs will be 1, 2, 3)
INSERT INTO courses (course_code, title, description, department, credit_unit, academic_level, semester, course_type, created_at, updated_at) VALUES
                                                                                                                                                  ('CSC101', 'Introduction to Computer Science', 'A foundational course on computational thinking, problem-solving, and the basics of programming using Python.', 'Computer Science', 3, 100, 'FIRST', 'CORE', NOW(), NOW()),
                                                                                                                                                  ('CSC201', 'Data Structures and Algorithms', 'A core course on fundamental data structures (lists, trees, graphs, etc.) and algorithmic analysis.', 'Computer Science', 3, 200, 'FIRST', 'CORE', NOW(), NOW()),
                                                                                                                                                  ('CSC202', 'Object-Oriented Programming', 'An in-depth course on object-oriented design principles and patterns using Java.', 'Computer Science', 3, 200, 'SECOND', 'CORE', NOW(), NOW());

-- Mathematics Courses (IDs will be 4, 5)
INSERT INTO courses (course_code, title, description, department, credit_unit, academic_level, semester, course_type, created_at, updated_at) VALUES
                                                                                                                                                  ('MTH101', 'Calculus I', 'An introduction to differential calculus, limits, and continuity.', 'Mathematics', 3, 100, 'FIRST', 'CORE', NOW(), NOW()), -- CORRECTED
                                                                                                                                                  ('MTH205', 'Linear Algebra', 'A course on vector spaces, matrices, determinants, and linear transformations.', 'Mathematics', 3, 200, 'SECOND', 'CORE', NOW(), NOW()); -- CORRECTED

-- General Studies Course (ID will be 6)
INSERT INTO courses (course_code, title, description, department, credit_unit, academic_level, semester, course_type, created_at, updated_at) VALUES
    ('GST111', 'Communication in English', 'A mandatory course on the use of English for academic purposes.', 'General Studies', 2, 100, 'FIRST', 'CORE', NOW(), NOW());


-- Now, insert the prerequisite relationships into the join table.
-- We use the IDs that were auto-generated above.

-- CSC201 (ID: 2) requires CSC101 (ID: 1)
INSERT INTO course_prerequisites (course_id, prerequisite_id) VALUES (2, 1);

-- CSC202 (ID: 3) requires CSC101 (ID: 1)
INSERT INTO course_prerequisites (course_id, prerequisite_id) VALUES (3, 1);

-- MTH205 (ID: 5) requires MTH101 (ID: 4)
INSERT INTO course_prerequisites (course_id, prerequisite_id) VALUES (5, 4);