import { AuthResponse, UserProfile, Course, Enrollment, Payment, CourseReview, FailedCourse, PagedResponse} from '@/types/index';
import { UserRegistrationDto, EnrollmentRequestDto, GradeRequestDto, ReviewRequestDto, PaymentInitiationResponseDto, UpdateUserProfileRequest , CourseDto} from '@/types/api';
import { toast } from 'sonner';

// The base URL for your API Gateway. It uses an environment variable for flexibility.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// A helper function to get the JWT from local storage.
const getAuthToken = (): string | null => localStorage.getItem('accessToken');

/**
 * A centralized service for all backend API interactions.
 */
export class ApiService {

    /**
     * The core, private request method. It handles all fetch logic,
     * error parsing, and automatically adding the Authorization header.
     */
    private static async request<T>(
        endpoint: string,
        options: RequestInit = {},
        isPublic = false
    ): Promise<T> {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = getAuthToken();
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (!isPublic && token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config: RequestInit = { ...options, headers };

        try {
            const response = await fetch(url, config);
            const responseData = await response.json();

           if (!response.ok) {
                throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
            }
            
            // FIXED: Handle both wrapped and unwrapped responses
            if (responseData.success !== undefined) {
                // Response is wrapped in ApiResponseWrapper
                if (responseData.success) {
                    return responseData.data;
                } else {
                    throw new Error(responseData.message || 'API request returned success: false');
                }
            } else {
                // Response is not wrapped (direct data)
                return responseData;
            }

        } catch (error) {
            console.error(`API request to ${endpoint} failed:`, error);
            throw error;
        }
    }
           

    // ===================================================================
    // AUTHENTICATION ENDPOINTS
    // ===================================================================

    static async login(credentials: { usernameOrEmailOrMatricNo: string; password: string }): Promise<AuthResponse> {
        // CORRECTED: login should also return a Promise, and it should not use the ApiResponseWrapper.
        return this.request<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, true);
    }

    static async signup(userData: UserRegistrationDto): Promise<AuthResponse> {
        // CORRECTED: The DTO and return type are correctly aligned.
        return this.request<AuthResponse>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(userData) }, true);
    }

    // ===================================================================
    // USER ENDPOINTS
    // ===================================================================

    static async getCurrentUserProfile(): Promise<{ userProfile: UserProfile }> {
        // Fixed: Return the expected structure based on your Dashboard usage
        const profile = await this.request<UserProfile>('/api/v1/users/me');
        return { userProfile: profile };
    }
    
// Corrected ApiService.ts
static async updateUserProfile(userId: number, profileData: UpdateUserProfileRequest): Promise<UserProfile> {
    return this.request(`/api/v1/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(profileData)
    });
}

    // --- Admin User Endpoints ---
   static async getAllStudents(): Promise<UserProfile[]> {
    return this.request(`/api/v1/users/students`);
}

static async getStudentByMatric(matriculationNumber: string): Promise<UserProfile | null> {
    try {
        const response = await this.request<UserProfile>(`/api/v1/users/students/search?matriculationNumber=${matriculationNumber}`);
        return response;
    } catch (error: any) {
        if (error.message?.includes('not found') || error.status === 404) {
            return null; // Student not found
        }
        throw error; // Re-throw other errors
    }
}

    static async deleteUser(userId: number): Promise<void> {
        return this.request(`/api/v1/users/${userId}`, { method: 'DELETE' });
    }

    // ===================================================================
    // COURSE ENDPOINTS
    // ===================================================================

    // Both admin and student
  static async getAllCourses(): Promise<Course[]> {
        return this.request('/api/v1/courses');
    }
    
    // Both admin and student
    static async getCourseById(courseId: number): Promise<Course> {
        return this.request(`/api/v1/courses/${courseId}`);
    }

    // --- Admin Course Endpoints ---
    static async createCourse(courseData: Partial<Course>): Promise<Course> {
        return this.request('/api/v1/courses', { method: 'POST', body: JSON.stringify(courseData) });
    }
    
    static async updateCourse(courseId: number, courseData: CourseDto): Promise<Course> {
    return this.request(`/api/v1/courses/${courseId}`, { 
        method: 'PUT', 
        body: JSON.stringify(courseData) 
    });
}

    static async deleteCourse(courseId: number): Promise<void> {
        return this.request(`/api/v1/courses/${courseId}`, { method: 'DELETE' });
    }

    // ===================================================================
    // ENROLLMENT ENDPOINTS
    // ===================================================================

    static async requestEnrollment(data: EnrollmentRequestDto): Promise<Enrollment> {
        return this.request('/api/v1/enrollments/request', { method: 'POST', body: JSON.stringify(data) });
    }
    
    static async getMyEnrollments(): Promise<Enrollment[]> {
        return this.request('/api/v1/enrollments/me');
    }

     static async getMyFailedCourses(): Promise<FailedCourse[]> {
        return this.request<FailedCourse[]>('/api/v1/enrollments/me/failed-courses');
    }
    // --- Admin Enrollment Endpoints ---
    static async getPendingEnrollments(): Promise<Enrollment[]> {
        return this.request('/api/v1/enrollments/pending');
    }

    static async getAllEnrollments(): Promise<Enrollment[]> {
        return this.request('/api/v1/enrollments');
    }

    static async updateEnrollmentStatus(enrollmentId: number, status: 'APPROVED' | 'REJECTED', adminComment?: string): Promise<Enrollment> {
        return this.request(`/api/v1/enrollments/${enrollmentId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status, adminComment })
        });
    }

    static async assignGrade(enrollmentId: number, gradeData: GradeRequestDto): Promise<Enrollment> {
        return this.request(`/api/v1/enrollments/${enrollmentId}/grade`, { 
            method: 'POST', 
            body: JSON.stringify(gradeData) 
        });
    }
    // ===================================================================
    // PAYMENT ENDPOINTS
    // ===================================================================

    static async initiatePayment(): Promise<PaymentInitiationResponseDto> {
        return this.request('/api/v1/payments/pay', { method: 'POST' });
    }

  static async confirmPayment(paymentId: string): Promise<Payment> {
    console.log('Confirming payment:', paymentId);
    try {
        const payment = await this.request<Payment>(`/api/v1/payments/confirm?payment_id=${paymentId}`);
        console.log('Payment confirmation response:', payment);
        return payment;
    } catch (error) {
        console.error('Error confirming payment:', error);
        throw error;
    }
}

    static async getMyPaymentHistory(): Promise<Payment[]> {
    console.log('Fetching payment history...');
    try {
        const payments = await this.request<Payment[]>('/api/v1/payments/my-history');
        console.log('Payment history response:', payments);
        
        // Log detailed payment info
        payments.forEach((payment, index) => {
            console.log(`Payment ${index}:`, {
                id: payment.paymentId,
                paymentId: payment.paymentId,
                status: payment.status,
                academicLevel: payment.academicLevel,
                semester: payment.semester,
                amount: payment.amount,
                paidAt: payment.paidAt
            });
        });
        
        return payments;
    } catch (error) {
        console.error('Error fetching payment history:', error);
        throw error;
    }
}

    static async getCurrentPaymentStatus(): Promise<any> {
    console.log('Fetching current payment status...');
    try {
        const status = await this.request('/api/v1/payments/status/current');
        console.log('Current payment status:', status);
        return status;
    } catch (error) {
        console.error('Error fetching current payment status:', error);
        throw error;
    }
}
    // --- Admin Payment Endpoints ---
    static async getAllPayments(): Promise<Payment[]> {
        return this.request('/api/v1/payments/history/all'); // CORRECTED: The endpoint is now /all
    }

    // ===================================================================
    // REVIEW ENDPOINTS
    // ===================================================================

    static async createReview(courseId: number, reviewData: ReviewRequestDto): Promise<CourseReview> {
        return this.request(`/api/v1/reviews/courses/${courseId}`, { method: 'POST', body: JSON.stringify(reviewData) });
    }

    static async getReviewsForCourse(courseId: number): Promise<CourseReview[]> {
        return this.request(`/api/v1/reviews/courses/${courseId}`);
    }

    static async getAllReviews(): Promise<CourseReview[]> {
        return this.request('/api/v1/reviews');
    }
}