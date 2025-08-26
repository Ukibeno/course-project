import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';
import { UserProfile, Course, Enrollment, Payment, CourseReview, EnrollmentRequestDto, PagedResponse } from '@/types/index';

// Custom hooks for API calls with React Query
export const useApiHooks = () => {
  const queryClient = useQueryClient();

  // Courses
  const useCourses = () => {
    return useQuery({
      queryKey: ['courses'],
      queryFn: ApiService.getAllCourses,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  const useCreateCourse = () => {
    return useMutation({
      mutationFn: ApiService.createCourse,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['courses'] });
        toast.success('Course created successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to create course: ${error.message}`);
      },
    });
  };

  const useUpdateCourse = () => {
    return useMutation({
      mutationFn: ({ courseId, course }: { courseId: number; course: any }) =>
        ApiService.updateCourse(courseId, course),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['courses'] });
        toast.success('Course updated successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to update course: ${error.message}`);
      },
    });
  };

  const useDeleteCourse = () => {
    return useMutation({
      mutationFn: ApiService.deleteCourse,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['courses'] });
        toast.success('Course deleted successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to delete course: ${error.message}`);
      },
    });
  };

  // Students
  const useStudents = (page = 0, size = 10) => {
    return useQuery({
      queryKey: ['students', page, size],
      queryFn: () => ApiService.getAllStudents(),
      staleTime: 5 * 60 * 1000,
    });
  };

  // Enrollments
  const useMyEnrollments = (userId: number) => {
    return useQuery({
      queryKey: ['myEnrollments', userId],
      queryFn: () => ApiService.getMyEnrollments(),
      enabled: !!userId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useAllEnrollments = () => {
    return useQuery({
      queryKey: ['allEnrollments'],
      queryFn: ApiService.getAllEnrollments,
      staleTime: 5 * 60 * 1000,
    });
  };

  const usePendingEnrollments = () => {
    return useQuery({
      queryKey: ['pendingEnrollments'],
      queryFn: ApiService.getPendingEnrollments,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useEnrollInCourse = () => {
    return useMutation({
      mutationFn: (data: EnrollmentRequestDto) => ApiService.requestEnrollment(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['myEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['allEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['pendingEnrollments'] });
        toast.success('Successfully enrolled in course');
      },
      onError: (error: any) => {
        toast.error(`Failed to enroll in course: ${error.message}`);
      },
    });
  };

  const useUpdateEnrollmentStatus = () => {
    return useMutation({
      mutationFn: ({ enrollmentId, status, adminComment }: { enrollmentId: number; status: 'APPROVED' | 'REJECTED'; adminComment?: string }) =>
        ApiService.updateEnrollmentStatus(enrollmentId, status, adminComment),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['myEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['allEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['pendingEnrollments'] });
        toast.success('Enrollment status updated successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to update enrollment status: ${error.message}`);
      },
    });
  };

  const useAssignGrade = () => {
    return useMutation({
      mutationFn: ({ enrollmentId, gradeData }: { enrollmentId: number; gradeData: any }) =>
        ApiService.assignGrade(enrollmentId, gradeData),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['myEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['allEnrollments'] });
        queryClient.invalidateQueries({ queryKey: ['pendingEnrollments'] });
        toast.success('Grade assigned successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to assign grade: ${error.message}`);
      },
    });
  };

  // Payments
  const useMyPaymentHistory = () => {
    return useQuery({
      queryKey: ['myPayments'],
      queryFn: ApiService.getMyPaymentHistory,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useInitiatePayment = () => {
    return useMutation({
      mutationFn: ApiService.initiatePayment,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['myPayments'] });
        toast.success('Payment initiated successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to initiate payment: ${error.message}`);
      },
    });
  };

  // Reviews
  const useAllReviews = () => {
    return useQuery({
      queryKey: ['reviews'],
      queryFn: ApiService.getAllReviews,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useReviewsForCourse = (courseId: number) => {
    return useQuery({
      queryKey: ['reviews', courseId],
      queryFn: () => ApiService.getReviewsForCourse(courseId),
      enabled: !!courseId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useCreateReview = () => {
    return useMutation({
      mutationFn: ({ courseId, reviewData }: { courseId: number; reviewData: any }) =>
        ApiService.createReview(courseId, reviewData),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['reviews'] });
        toast.success('Review created successfully');
      },
      onError: (error: any) => {
        toast.error(`Failed to create review: ${error.message}`);
      },
    });
  };

  return {
    useCourses,
    useCreateCourse,
    useUpdateCourse,
    useDeleteCourse,
    useStudents,
    useMyEnrollments,
    useAllEnrollments,
    usePendingEnrollments,
    useEnrollInCourse,
    useUpdateEnrollmentStatus,
    useAssignGrade,
    useMyPaymentHistory,
    useInitiatePayment,
    useAllReviews,
    useReviewsForCourse,
    useCreateReview,
  };
};