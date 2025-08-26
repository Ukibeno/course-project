import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Course, Student, Enrollment, Payment, Testimonial, Announcement, Admin, CourseReview } from '@/types';
import { mockCourses, mockStudents } from '@/data';

interface DataContextType {
  // Course management
  courses: Course[];
  addCourse: (course: Omit<Course, 'id'>) => boolean;
  updateCourse: (id: string, updates: Partial<Course>) => boolean;
  deleteCourse: (id: string) => boolean;
  getCourseById: (id: string) => Course | undefined;
  getCoursesForLevel: (level: string, semester: string) => Course[];
  
  // Student management
  students: Student[];
  addStudent: (student: Omit<Student, 'id'>) => boolean;
  updateStudent: (id: string, updates: Partial<Student>) => boolean;
  getStudentById: (id: string) => Student | undefined;
  getStudentByMatric: (matricNo: string) => Student | undefined;
  updateStudentProfile: (id: string, updates: Partial<Student>) => boolean;
  createStudentProfile: (profile: Omit<Student, 'id'>) => boolean;
  getStudentCreditUnits: (studentId: string, level: string, semester: string) => number;
  getSemesterCreditLimit: (level: string, semester: string) => number;
  getAllStudents: () => Student[];
  
  // Enrollment management
  enrollments: Enrollment[];
  enrollInCourse: (studentId: string, courseId: string) => boolean;
  getStudentEnrollments: (studentId: string) => Enrollment[];
  canEnrollInCourse: (studentId: string, courseId: string) => { canEnroll: boolean; reason?: string };
  getRetakeCourses: (studentId: string, level: string, semester: string) => Course[];
  dropCourse: (enrollmentId: string) => boolean;
  getPendingEnrollments: () => Enrollment[];
  approveEnrollment: (enrollmentId: string, approvedBy: string) => boolean;
  rejectEnrollment: (enrollmentId: string, rejectedBy: string, reason: string) => boolean;
  
  // Payment management
  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id'>) => boolean;
  checkPaymentStatus: (studentId: string, level: string, semester: string) => boolean;
  getStudentPayments: (studentId: string) => Payment[];
  makePayment: (studentId: string, level: string, semester: string, amount: number) => boolean;
  levelFees: Record<string, number>;
  
  // Course Reviews
  getCourseReviews: (courseId: string) => CourseReview[];
  addCourseReview: (courseId: string, studentId: string, rating: number, comment?: string) => boolean;
  getAllCourseReviews: () => CourseReview[];
  
  // Portal content management
  portalContent: {
    hero: {
      title: string;
      subtitle: string;
      ctaText: string;
    };
    features: Array<{
      id: string;
      title: string;
      description: string;
      icon: string;
    }>;
  };
  updateHeroContent: (hero: { title: string; subtitle: string; ctaText: string }) => boolean;
  addFeature: (title: string, description: string, icon: string) => boolean;
  updateFeature: (id: string, title: string, description: string, icon: string) => boolean;
  deleteFeature: (id: string) => boolean;
  
  // Testimonials
  getTestimonials: () => Testimonial[];
  addTestimonial: (content: string, author: string, title: string) => boolean;
  updateTestimonial: (id: string, content: string, author: string, title: string) => boolean;
  deleteTestimonial: (id: string) => boolean;
  
  // Announcements
  getAnnouncements: () => Announcement[];
  addAnnouncement: (title: string, content: string, type: string) => boolean;
  updateAnnouncement: (id: string, title: string, content: string, type: string) => boolean;
  deleteAnnouncement: (id: string) => boolean;
  
  // Admin functions
  recordCourseGrade: (studentId: string, courseId: string, grade: string) => boolean;
  currentAcademicYear: string;
  updateAcademicYear: (year: string) => boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([
    {
      id: '1',
      studentId: '1',
      courseId: '11',
      status: 'approved',
      enrollmentDate: '2023-08-15',
      approvedBy: 'admin',
      approvedDate: '2023-08-16'
    },
    {
      id: '2',
      studentId: '1',
      courseId: '12',
      status: 'approved',
      enrollmentDate: '2023-08-15',
      approvedBy: 'admin',
      approvedDate: '2023-08-16'
    },
    {
      id: '3',
      studentId: '1',
      courseId: '13',
      status: 'approved',
      enrollmentDate: '2023-08-15',
      approvedBy: 'admin',
      approvedDate: '2023-08-16'
    }
  ]);
  
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: '1',
      studentId: '1',
      amount: 150000,
      semester: 'First Semester',
      academicYear: '2023/2024',
      paymentDate: '2023-08-01',
      paidDate: '2023-08-01',
      status: 'paid',
      level: '300L',
      dueDate: '2023-08-31'
    },
    {
      id: '2',
      studentId: '2',
      amount: 150000,
      semester: 'First Semester',
      academicYear: '2023/2024',
      paymentDate: '2023-08-01',
      paidDate: '2023-08-01',
      status: 'paid',
      level: '300L',
      dueDate: '2023-08-31'
    },
    {
      id: '3',
      studentId: '3',
      amount: 150000,
      semester: 'First Semester',
      academicYear: '2023/2024',
      paymentDate: '2023-08-01',
      paidDate: '2023-08-01',
      status: 'paid',
      level: '200L',
      dueDate: '2023-08-31'
    }
  ]);

  const [courseReviews, setCourseReviews] = useState<CourseReview[]>([]);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([
    {
      id: '1',
      author: 'John Doe',
      title: '300L Computer Science Student',
      content: 'The course portal has made registration so much easier. I can track my progress and manage my courses efficiently.',
      rating: 5,
      createdAt: '2023-09-15'
    },
    {
      id: '2',
      author: 'Jane Smith',
      title: '400L Computer Science Student',
      content: 'Excellent platform for managing academic activities. The interface is intuitive and the features are comprehensive.',
      rating: 5,
      createdAt: '2023-09-10'
    }
  ]);

  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: '1',
      title: 'Course Registration for Second Semester 2023/2024',
      content: 'Course registration for the second semester will begin on January 15, 2024. Please ensure all fees are paid before registration.',
      type: 'info',
      isActive: true,
      createdAt: '2023-12-01',
      updatedAt: '2023-12-01'
    },
    {
      id: '2',
      title: 'System Maintenance Notice',
      content: 'The portal will undergo scheduled maintenance on December 20, 2023, from 2:00 AM to 6:00 AM. Services may be temporarily unavailable.',
      type: 'warning',
      isActive: true,
      createdAt: '2023-12-15',
      updatedAt: '2023-12-15'
    }
  ]);

  const [portalContent, setPortalContent] = useState({
    hero: {
      title: 'Welcome to Computer Science Department Portal',
      subtitle: 'Your gateway to academic excellence. Manage your courses, track your progress, and connect with your academic journey seamlessly.',
      ctaText: 'Get Started Today'
    },
    features: [
      {
        id: '1',
        title: 'Course Registration',
        description: 'Easy and efficient course registration system',
        icon: 'BookOpen'
      },
      {
        id: '2',
        title: 'Grade Tracking',
        description: 'Monitor your academic progress in real-time',
        icon: 'BarChart3'
      },
      {
        id: '3',
        title: 'Payment Management',
        description: 'Secure and convenient fee payment system',
        icon: 'CreditCard'
      },
      {
        id: '4',
        title: '24/7 Support',
        description: 'Round-the-clock assistance for all your needs',
        icon: 'MessageSquare'
      }
    ]
  });

  const [currentAcademicYear, setCurrentAcademicYear] = useState('2023/2024');

  const levelFees = {
    '100L': 120000,
    '200L': 130000,
    '300L': 150000,
    '400L': 160000
  };

  // Course management
  const addCourse = (course: Omit<Course, 'id'>): boolean => {
    const newCourse: Course = {
      ...course,
      id: Date.now().toString()
    };
    setCourses(prev => [...prev, newCourse]);
    return true;
  };

  const updateCourse = (id: string, updates: Partial<Course>): boolean => {
    setCourses(prev => prev.map(course => 
      course.id === id ? { ...course, ...updates } : course
    ));
    return true;
  };

  const deleteCourse = (id: string): boolean => {
    setCourses(prev => prev.filter(course => course.id !== id));
    return true;
  };

  const getCourseById = (id: string): Course | undefined => {
    return courses.find(course => course.id === id);
  };

  const getCoursesForLevel = (level: string, semester: string): Course[] => {
    return courses.filter(course => 
      course.level === level && course.semester === semester
    );
  };

  // Student management
  const addStudent = (student: Omit<Student, 'id'>): boolean => {
    const newStudent: Student = {
      ...student,
      id: Date.now().toString()
    };
    setStudents(prev => [...prev, newStudent]);
    return true;
  };

  const updateStudent = (id: string, updates: Partial<Student>): boolean => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
    return true;
  };

  const getStudentById = (id: string): Student | undefined => {
    return students.find(student => student.id === id);
  };

  const getStudentByMatric = (matricNo: string): Student | undefined => {
    return students.find(student => student.matricNo === matricNo);
  };

  const updateStudentProfile = (id: string, updates: Partial<Student>): boolean => {
    return updateStudent(id, updates);
  };

  const createStudentProfile = (profile: Omit<Student, 'id'>): boolean => {
    return addStudent(profile);
  };

  const getAllStudents = (): Student[] => {
    return students;
  };

  const getStudentCreditUnits = (studentId: string, level: string, semester: string): number => {
    const studentEnrollments = enrollments.filter(e => 
      e.studentId === studentId && e.status === 'approved'
    );
    
    let totalCredits = 0;
    studentEnrollments.forEach(enrollment => {
      const course = getCourseById(enrollment.courseId);
      if (course && course.level === level && course.semester === semester) {
        totalCredits += course.credits;
      }
    });
    
    return totalCredits;
  };

  const getSemesterCreditLimit = (level: string, semester: string): number => {
    const limits: Record<string, number> = {
      '100L': 24,
      '200L': 24,
      '300L': 20,
      '400L': 18
    };
    return limits[level] || 24;
  };

  // Enrollment management
  const enrollInCourse = (studentId: string, courseId: string): boolean => {
    const newEnrollment: Enrollment = {
      id: Date.now().toString(),
      studentId,
      courseId,
      status: 'pending',
      enrollmentDate: new Date().toISOString().split('T')[0]
    };
    setEnrollments(prev => [...prev, newEnrollment]);
    return true;
  };

  const getStudentEnrollments = (studentId: string): Enrollment[] => {
    return enrollments.filter(enrollment => enrollment.studentId === studentId);
  };

  const canEnrollInCourse = (studentId: string, courseId: string): { canEnroll: boolean; reason?: string } => {
    const student = getStudentById(studentId);
    const course = getCourseById(courseId);
    
    if (!student || !course) {
      return { canEnroll: false, reason: 'Student or course not found' };
    }

    const existingEnrollment = enrollments.find(e => 
      e.studentId === studentId && e.courseId === courseId
    );

    if (existingEnrollment) {
      return { canEnroll: false, reason: 'Already enrolled in this course' };
    }

    const currentCredits = getStudentCreditUnits(studentId, student.level, student.currentSemester);
    const creditLimit = getSemesterCreditLimit(student.level, student.currentSemester);

    if (currentCredits + course.credits > creditLimit) {
      return { canEnroll: false, reason: 'Credit limit exceeded' };
    }

    return { canEnroll: true };
  };

  const getRetakeCourses = (studentId: string, level: string, semester: string): Course[] => {
    const student = getStudentById(studentId);
    if (!student || !student.failedCourses) return [];

    return student.failedCourses.map(failedCourse => getCourseById(failedCourse.courseId)).filter(Boolean) as Course[];
  };

  const dropCourse = (enrollmentId: string): boolean => {
    setEnrollments(prev => prev.filter(e => e.id !== enrollmentId));
    return true;
  };

  const getPendingEnrollments = (): Enrollment[] => {
    return enrollments.filter(e => e.status === 'pending');
  };

  const approveEnrollment = (enrollmentId: string, approvedBy: string): boolean => {
    setEnrollments(prev => prev.map(e => 
      e.id === enrollmentId 
        ? { ...e, status: 'approved', approvedBy, approvedDate: new Date().toISOString().split('T')[0] }
        : e
    ));
    return true;
  };

  const rejectEnrollment = (enrollmentId: string, rejectedBy: string, reason: string): boolean => {
    setEnrollments(prev => prev.map(e => 
      e.id === enrollmentId 
        ? { ...e, status: 'rejected', rejectedBy, rejectedReason: reason, rejectedDate: new Date().toISOString().split('T')[0] }
        : e
    ));
    return true;
  };

  // Payment management
  const addPayment = (payment: Omit<Payment, 'id'>): boolean => {
    const newPayment: Payment = {
      ...payment,
      id: Date.now().toString()
    };
    setPayments(prev => [...prev, newPayment]);
    return true;
  };

  const checkPaymentStatus = (studentId: string, level: string, semester: string): boolean => {
    return payments.some(payment => 
      payment.studentId === studentId &&
      payment.level === level &&
      payment.semester === semester &&
      payment.status === 'paid'
    );
  };

  const getStudentPayments = (studentId: string): Payment[] => {
    return payments.filter(p => p.studentId === studentId);
  };

  const makePayment = (studentId: string, level: string, semester: string, amount: number): boolean => {
    const newPayment: Payment = {
      id: Date.now().toString(),
      studentId,
      amount,
      level,
      semester,
      academicYear: currentAcademicYear,
      status: 'paid',
      dueDate: new Date().toISOString().split('T')[0],
      paidDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString().split('T')[0]
    };
    setPayments(prev => [...prev, newPayment]);
    return true;
  };

  // Course Reviews
  const getCourseReviews = (courseId: string): CourseReview[] => {
    return courseReviews.filter(review => review.courseId === courseId);
  };

  const addCourseReview = (courseId: string, studentId: string, rating: number, comment?: string): boolean => {
    const newReview: CourseReview = {
      id: Date.now().toString(),
      courseId,
      studentId,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    setCourseReviews(prev => [...prev, newReview]);
    return true;
  };

  const getAllCourseReviews = (): CourseReview[] => {
    return courseReviews;
  };

  // Portal content management
  const updateHeroContent = (hero: { title: string; subtitle: string; ctaText: string }): boolean => {
    setPortalContent(prev => ({ ...prev, hero }));
    return true;
  };

  const addFeature = (title: string, description: string, icon: string): boolean => {
    const newFeature = {
      id: Date.now().toString(),
      title,
      description,
      icon
    };
    setPortalContent(prev => ({
      ...prev,
      features: [...prev.features, newFeature]
    }));
    return true;
  };

  const updateFeature = (id: string, title: string, description: string, icon: string): boolean => {
    setPortalContent(prev => ({
      ...prev,
      features: prev.features.map(feature => 
        feature.id === id ? { ...feature, title, description, icon } : feature
      )
    }));
    return true;
  };

  const deleteFeature = (id: string): boolean => {
    setPortalContent(prev => ({
      ...prev,
      features: prev.features.filter(feature => feature.id !== id)
    }));
    return true;
  };

  // Testimonials
  const getTestimonials = (): Testimonial[] => testimonials;

  const addTestimonial = (content: string, author: string, title: string): boolean => {
    const newTestimonial: Testimonial = {
      id: Date.now().toString(),
      content,
      author,
      title,
      rating: 5,
      createdAt: new Date().toISOString()
    };
    setTestimonials(prev => [...prev, newTestimonial]);
    return true;
  };

  const updateTestimonial = (id: string, content: string, author: string, title: string): boolean => {
    setTestimonials(prev => prev.map(testimonial => 
      testimonial.id === id ? { ...testimonial, content, author, title } : testimonial
    ));
    return true;
  };

  const deleteTestimonial = (id: string): boolean => {
    setTestimonials(prev => prev.filter(testimonial => testimonial.id !== id));
    return true;
  };

  // Announcements
  const getAnnouncements = (): Announcement[] => announcements;

  const addAnnouncement = (title: string, content: string, type: string): boolean => {
    const newAnnouncement: Announcement = {
      id: Date.now().toString(),
      title,
      content,
      type: type as 'info' | 'warning' | 'success' | 'urgent',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAnnouncements(prev => [...prev, newAnnouncement]);
    return true;
  };

  const updateAnnouncement = (id: string, title: string, content: string, type: string): boolean => {
    setAnnouncements(prev => prev.map(announcement => 
      announcement.id === id ? { 
        ...announcement, 
        title, 
        content, 
        type: type as 'info' | 'warning' | 'success' | 'urgent',
        updatedAt: new Date().toISOString()
      } : announcement
    ));
    return true;
  };

  const deleteAnnouncement = (id: string): boolean => {
    setAnnouncements(prev => prev.filter(announcement => announcement.id !== id));
    return true;
  };

  // Admin functions
  const recordCourseGrade = (studentId: string, courseId: string, grade: string): boolean => {
    setEnrollments(prev => prev.map(e => 
      e.studentId === studentId && e.courseId === courseId 
        ? { ...e, grade, gradedBy: 'admin', gradedDate: new Date().toISOString().split('T')[0] }
        : e
    ));
    return true;
  };

  const updateAcademicYear = (year: string): boolean => {
    setCurrentAcademicYear(year);
    return true;
  };

  const value: DataContextType = {
    // Course management
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    getCourseById,
    getCoursesForLevel,
    
    // Student management
    students,
    addStudent,
    updateStudent,
    getStudentById,
    getStudentByMatric,
    updateStudentProfile,
    createStudentProfile,
    getStudentCreditUnits,
    getSemesterCreditLimit,
    getAllStudents,
    
    // Enrollment management
    enrollments,
    enrollInCourse,
    getStudentEnrollments,
    canEnrollInCourse,
    getRetakeCourses,
    dropCourse,
    getPendingEnrollments,
    approveEnrollment,
    rejectEnrollment,
    
    // Payment management
    payments,
    addPayment,
    checkPaymentStatus,
    getStudentPayments,
    makePayment,
    levelFees,
    
    // Course Reviews
    getCourseReviews,
    addCourseReview,
    getAllCourseReviews,
    
    // Portal content management
    portalContent,
    updateHeroContent,
    addFeature,
    updateFeature,
    deleteFeature,
    
    // Testimonials
    getTestimonials,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    
    // Announcements
    getAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    
    // Admin functions
    recordCourseGrade,
    currentAcademicYear,
    updateAcademicYear
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
