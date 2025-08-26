
export interface User {
  profile: UserProfile;
  userId: number;
  email: string;
  username: string; // This comes from the 'sub' claim in the JWT
  role: 'STUDENT' | 'ADMIN';
  authorities: string;
}


export interface UserProfile {
  userId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  matriculationNumber?: string;
  academicLevel?: number;
  semester?: 'FIRST' | 'SECOND';
  currentAcademicYear?: string;
}


// ===================================================================
// SERVICE-SPECIFIC TYPES
// ===================================================================

/**
 * Represents a course, matching the CourseResponseDto from the backend.
 */
export interface Course {
  id: number;
  courseCode: string;
  title: string;
  description: string;
  creditUnit: number;
  department: string;
  academicLevel?: number; // Corrected to string
  semester: 'FIRST' | 'SECOND';
  courseType: 'CORE' | 'ELECTIVE';
  prerequisites: { id: number; courseCode: string; title: string; }[];
}

export interface CoursePrerequisite {
  id: number;
  courseCode: string;
  title: string;
}

export interface FailedCourse {
  courseId: number;
  courseCode: string;
  courseTitle: string;
  academicLevel?: number // Corrected to string
  semester: string;
  grade: 'F';
}

export interface Enrollment {
  id: number;
  user: UserProfile; // Enriched user data from user-service
  course: Course;    // Enriched course data from course-service
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'DROPPED';
  grade?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  comment?: string;
  enrolledAt: string; // ISO date string (e.g., "2025-08-16T10:30:00Z")
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}
/**
 * Represents a payment record, matching the PaymentResponseDto.
 */
export interface Payment {
  paymentId: string;
  user: UserProfile; // Enriched user data from user-service
  academicLevel: number // Corrected to string
  semester: 'FIRST' | 'SECOND';
  amount: number; // In kobo/cents
  currency: string; // e.g., "NGN"
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string; // ISO date string
  paidAt?: string;   // ISO date string
}

/**
 * Represents a course review, matching the ReviewResponseDto.
 */
export interface CourseReview {
  id: number;
  student: UserProfile; // Enriched user data from user-service
  course: Course;       // Enriched course data from course-service
  rating: number;
  comment?: string;
  createdAt: string; // ISO date string
}

export interface PagedResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface EnrollmentRequestDto {
  courseId: number;
}

export interface EnrollmentStatusUpdateRequestDto {
    status: 'APPROVED' | 'REJECTED';
    comment?: string;
}

export type EnrollmentStatusUI = 'none' | 'pending' | 'approved' | 'rejected' | 'dropped' | 'completed';

export interface Testimonial {
  id: string;
  author: string;
  title: string;
  content: string;
  rating: number;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PortalContent {
  id: string;
  section: 'hero' | 'features' | 'cta';
  title: string;
  description: string;
  updatedAt: string;
}
