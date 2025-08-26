import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';
import { Course, Student, Enrollment, Payment, CompletedCourse } from '@/types';
import { mockCourses, mockStudents } from '@/data';

interface OptimizedDataContextType {
  // Core data
  courses: Course[];
  students: Student[];
  enrollments: Enrollment[];
  payments: Payment[];
  grades: Record<string, Record<string, string>>; // studentId -> courseId -> grade
  
  // Optimized computed data
  coursesByLevel: Record<string, Course[]>;
  studentsByLevel: Record<string, Student[]>;
  levelFees: Record<string, number>;
  
  // Core actions only - reduce context size
  updateCourse: (id: string, updates: Partial<Course>) => boolean;
  updateStudent: (id: string, updates: Partial<Student>) => boolean;
  enrollInCourse: (studentId: string, courseId: string) => boolean;
  makePayment: (studentId: string, level: string, semester: string, amount: number) => boolean;
  approveEnrollment: (enrollmentId: string, adminId?: string) => boolean;
  rejectEnrollment: (enrollmentId: string, reason: string, adminId?: string) => boolean;
  recordGrade: (studentId: string, courseId: string, grade: string, gradedBy: string) => boolean;
}

const OptimizedDataContext = createContext<OptimizedDataContextType | undefined>(undefined);

export const OptimizedDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [grades, setGrades] = useState<Record<string, Record<string, string>>>({});

  // Memoized computed values to avoid recalculation
  const coursesByLevel = useMemo(() => {
    return courses.reduce((acc, course) => {
      if (!acc[course.level]) acc[course.level] = [];
      acc[course.level].push(course);
      return acc;
    }, {} as Record<string, Course[]>);
  }, [courses]);

  const studentsByLevel = useMemo(() => {
    return students.reduce((acc, student) => {
      if (!acc[student.level]) acc[student.level] = [];
      acc[student.level].push(student);
      return acc;
    }, {} as Record<string, Student[]>);
  }, [students]);

  const levelFees = useMemo(() => ({
    '100L': 120000,
    '200L': 130000,
    '300L': 150000,
    '400L': 160000
  }), []);

  // Optimized actions - only essential ones
  const updateCourse = (id: string, updates: Partial<Course>): boolean => {
    setCourses(prev => prev.map(course => 
      course.id === id ? { ...course, ...updates } : course
    ));
    return true;
  };

  const updateStudent = (id: string, updates: Partial<Student>): boolean => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
    return true;
  };

  const enrollInCourse = useCallback((studentId: string, courseId: string): boolean => {
    const newEnrollment: Enrollment = {
      id: Date.now().toString(),
      studentId,
      courseId,
      status: 'pending',
      enrollmentDate: new Date().toISOString().split('T')[0]
    };
    setEnrollments(prev => [...prev, newEnrollment]);
    return true;
  }, []);

  const makePayment = (studentId: string, level: string, semester: string, amount: number): boolean => {
    const newPayment: Payment = {
      id: Date.now().toString(),
      studentId,
      amount,
      level,
      semester,
      academicYear: '2023/2024',
      status: 'paid',
      dueDate: new Date().toISOString().split('T')[0],
      paidDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString().split('T')[0]
    };
    setPayments(prev => [...prev, newPayment]);
    return true;
  };

  const approveEnrollment = useCallback((enrollmentId: string, adminId?: string): boolean => {
    setEnrollments(prev => prev.map(enrollment => 
      enrollment.id === enrollmentId 
        ? { 
            ...enrollment, 
            status: 'approved',
            approvedBy: adminId || 'admin',
            approvedDate: new Date().toISOString().split('T')[0]
          }
        : enrollment
    ));
    return true;
  }, []);

  const rejectEnrollment = useCallback((enrollmentId: string, reason: string, adminId?: string): boolean => {
    setEnrollments(prev => prev.map(enrollment => 
      enrollment.id === enrollmentId 
        ? { 
            ...enrollment, 
            status: 'rejected',
            rejectedReason: reason,
            rejectedBy: adminId || 'admin',
            rejectedDate: new Date().toISOString().split('T')[0]
          }
        : enrollment
    ));
    return true;
  }, []);

  const recordGrade = useCallback((studentId: string, courseId: string, grade: string, gradedBy: string): boolean => {
    // Update grades record
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [courseId]: grade
      }
    }));

    // Update enrollment status to graded/completed
    setEnrollments(prev => prev.map(enrollment => 
      enrollment.studentId === studentId && enrollment.courseId === courseId
        ? { 
            ...enrollment, 
            status: 'graded',
            grade,
            gradedBy,
            gradedDate: new Date().toISOString().split('T')[0]
          }
        : enrollment
    ));

    // Add to student's completed courses
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setStudents(prev => prev.map(student => 
        student.id === studentId
          ? {
              ...student,
              completedCourses: [
                ...(student.completedCourses || []),
                {
                  id: Date.now().toString(),
                  courseId,
                  courseCode: course.code,
                  courseTitle: course.title,
                  grade,
                  credits: course.credits,
                  semester: course.semester,
                  academicYear: course.academicYear,
                  completedAt: new Date().toISOString().split('T')[0]
                }
              ].filter((completedCourse, index, arr) => 
                // Remove duplicates - keep latest completion
                arr.findIndex(c => c.courseId === completedCourse.courseId) === index
              ),
              completedCredits: student.completedCredits + (
                student.completedCourses?.some(c => c.courseId === courseId) ? 0 : course.credits
              )
            }
          : student
      ));
    }

    return true;
  }, [courses]);

  const value = useMemo(() => ({
    courses,
    students,
    enrollments,
    payments,
    grades,
    coursesByLevel,
    studentsByLevel,
    levelFees,
    updateCourse,
    updateStudent,
    enrollInCourse,
    makePayment,
    approveEnrollment,
    rejectEnrollment,
    recordGrade,
  }), [courses, students, enrollments, payments, grades, coursesByLevel, studentsByLevel, levelFees, enrollInCourse, approveEnrollment, rejectEnrollment, recordGrade]);

  return (
    <OptimizedDataContext.Provider value={value}>
      {children}
    </OptimizedDataContext.Provider>
  );
};

export const useOptimizedData = () => {
  const context = useContext(OptimizedDataContext);
  if (!context) {
    throw new Error('useOptimizedData must be used within an OptimizedDataProvider');
  }
  return context;
};