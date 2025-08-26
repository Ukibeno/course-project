
export interface UserRegistrationDto {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  matriculationNumber: string;
  password: string;
  academicLevel: number;
  semester: 'FIRST' | 'SECOND';
  currentAcademicYear: string;
}

export interface PaymentInitiationResponseDto{
     paymentId: string;
     checkoutUrl: string;
      amount: number;
     currency: string;
}


export interface UpdateUserProfileRequest {
  academicLevel: number;
  semester: 'FIRST' | 'SECOND';
  currentAcademicYear?: string;
}
/**
 * Defines the shape of the data for creating or updating a course.
 * Used by an admin.
 */
export interface CourseDto {
  courseCode: string;
  title: string;
  description: string;
  creditUnit: number;
  department: string;
  academicLevel: number; // Corrected to string
  semester: 'FIRST' | 'SECOND';
  courseType: 'CORE' | 'ELECTIVE';
  prerequisiteIds: number[];
}

/**
 * Defines the shape of the data for a student requesting an enrollment.
 */
export interface EnrollmentRequestDto {
  courseId: number;
}

/**
 * Defines the shape of the data for an admin assigning a grade.
 */
export interface GradeRequestDto {
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
}

/**
 * Defines the shape of the data for a student submitting a course review.
 */
export interface ReviewRequestDto {
  rating: number; // Should be between 1 and 5
  comment?: string;
}