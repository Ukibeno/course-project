
import { Student } from '@/types';

export const mockStudents: Student[] = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@student.edu.ng',
    matricNo: 'CSC/2021/001',
    studentId: 'STU001',
    level: '300L',
    currentSemester: 'First Semester',
    department: 'Computer Science',
    year: 'Junior',
    completedCredits: 85,
    image: '/placeholder.svg',
    enrolledCourses: ['11', '12', '13'],
    completedCourses: [
      {
        id: '1',
        courseId: '1',
        courseCode: 'CSC101',
        courseTitle: 'Introduction to Computer Science',
        grade: 'B',
        credits: 3,
        semester: 'First Semester',
        academicYear: '2021/2022',
        completedAt: '2022-06-15'
      },
      {
        id: '2',
        courseId: '2',
        courseCode: 'MTH101',
        courseTitle: 'General Mathematics',
        grade: 'A',
        credits: 3,
        semester: 'First Semester',
        academicYear: '2021/2022',
        completedAt: '2022-06-15'
      }
    ],
    hasPaid: true,
    paymentStatus: 'paid',
    failedCourses: []
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@student.edu.ng',
    matricNo: 'CSC/2021/002',
    studentId: 'STU002',
    level: '300L',
    currentSemester: 'First Semester',
    department: 'Computer Science',
    year: 'Junior',
    completedCredits: 88,
    gpa: 3.85,
    image: '/placeholder.svg',
    enrolledCourses: ['11', '12', '13'],
    completedCourses: [
      {
        id: '3',
        courseId: '1',
        courseCode: 'CSC101',
        courseTitle: 'Introduction to Computer Science',
        grade: 'A',
        credits: 3,
        semester: 'First Semester',
        academicYear: '2021/2022',
        completedAt: '2022-06-15'
      }
    ],
    hasPaid: true,
    paymentStatus: 'paid',
    failedCourses: []
  },
  {
    id: '3',
    firstName: 'Michael',
    lastName: 'Johnson',
    email: 'michael@student.edu.ng',
    matricNo: 'CSC/2022/003',
    level: '200L',
    currentSemester: 'First Semester',
    department: 'Computer Science',
    year: 'Sophomore',
    completedCredits: 45,
    image: '/placeholder.svg',
    enrolledCourses: ['6', '7', '8'],
    completedCourses: [],
    hasPaid: true,
    paymentStatus: 'paid',
    failedCourses: []
  },
  {
    id: '4',
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah@student.edu.ng',
    matricNo: 'CSC/2023/004',
    studentId: 'STU004',
    level: '100L',
    currentSemester: 'Second Semester',
    department: 'Computer Science',
    year: 'Freshman',
    completedCredits: 18,
    gpa: 3.90,
    image: '/placeholder.svg',
    enrolledCourses: ['4', '5'],
    completedCourses: [],
    hasPaid: true,
    paymentStatus: 'paid',
    failedCourses: []
  },
  {
    id: '5',
    firstName: 'David',
    lastName: 'Brown',
    email: 'david@student.edu.ng',
    matricNo: 'CSC/2020/005',
    studentId: 'STU005',
    level: '400L',
    currentSemester: 'Second Semester',
    department: 'Computer Science',
    year: 'Senior',
    completedCredits: 125,
    gpa: 3.65,
    image: '/placeholder.svg',
    enrolledCourses: ['18', '19', '20'],
    completedCourses: [
      {
        id: '4',
        courseId: '11',
        courseCode: 'CSC301',
        courseTitle: 'Data Structures and Algorithms',
        grade: 'B',
        credits: 4,
        semester: 'First Semester',
        academicYear: '2022/2023',
        completedAt: '2023-06-15'
      }
    ],
    hasPaid: true,
    paymentStatus: 'paid',
    failedCourses: []
  }
];
