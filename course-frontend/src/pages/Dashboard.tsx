// File: src/pages/Dashboard.tsx

import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserProfile, Course, Enrollment, Payment, FailedCourse } from '@/types';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, CreditCard, GraduationCap, AlertTriangle, Lock, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { StudentPendingApprovals } from '@/components/StudentPendingApprovals';
import { CourseReviewCard } from '@/components/CourseReviewCard';
import { PaymentSection } from '@/components/PaymentSection';
import { CreditStatus } from '@/components/CreditStatus';
import { EnrolledCourses } from '@/components/EnrolledCourses';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [failedCourses, setFailedCourses] = useState<FailedCourse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

    const refreshKey = useMemo(() => {
        const searchParams = new URLSearchParams(location.search);
        const paymentConfirmed = searchParams.get('payment_confirmed');
        const paymentSuccess = searchParams.get('payment_success');
        
        if (paymentConfirmed || paymentSuccess) {
            return Date.now();
        }
        return location.search;
    }, [location.search]);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (user.role === 'ADMIN') {
            navigate('/admin/dashboard');
            return;
        }

        const fetchDashboardData = async () => {
            setIsLoading(true);

            const searchParams = new URLSearchParams(location.search);
            const paymentConfirmed = searchParams.get('payment_confirmed');
            
            if (paymentConfirmed) {
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            
            try {
                const [userProfileResponse, userEnrollments, userPayments, allCourses, studentFailedCourses] = await Promise.all([
                    ApiService.getCurrentUserProfile(),
                    ApiService.getMyEnrollments(),
                    ApiService.getMyPaymentHistory(),
                    ApiService.getAllCourses(),
                    ApiService.getMyFailedCourses()
                ]);

                setProfile(userProfileResponse.userProfile);
                setEnrollments(userEnrollments);
                setPayments(userPayments);
                setCourses(allCourses);
                setFailedCourses(studentFailedCourses);

                const paymentId = searchParams.get('payment_id');
                const paymentStatus = searchParams.get('status');
                const paymentSuccess = searchParams.get('payment_success');
            
                if (paymentConfirmed || paymentSuccess) {
                    toast.success('Payment completed successfully! You can now enroll in courses.');
                    setShowPaymentSuccess(true);
                    navigate(location.pathname, { replace: true });
                } else if (paymentId && paymentStatus === 'success') {
                    try {
                        await ApiService.confirmPayment(paymentId);
                        toast.success('Payment completed successfully!');
                        setShowPaymentSuccess(true);
                    } catch (error) {
                        console.log('Payment confirmation optional:', error);
                    }
                    navigate(location.pathname, { replace: true });
                }

            } catch (error: any) {
                toast.error(`Failed to load dashboard data: ${error.message}`);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, [user, navigate, location.search, refreshKey]);

    const handlePayment = async () => {
        setIsProcessingPayment(true);
        try {
            const response = await ApiService.initiatePayment();
            window.location.href = response.checkoutUrl;
        } catch (error: any) {
            toast.error(`Payment initiation failed: ${error.message}`);
            setIsProcessingPayment(false);
        }
    };

    const getFeeForSemester = (): number => {
        return 100000;
    };

    const derivedData = useMemo(() => {
        if (!profile) return null;

        const approvedEnrollments = enrollments.filter(e => e.status === 'APPROVED');
        const enrolledCourses = approvedEnrollments.map(e => e.course);
        const totalCredits = enrolledCourses.reduce((sum, course) => sum + (course.creditUnit || 0), 0);
        const creditLimit = (profile.academicLevel === 100 || profile.academicLevel === 200) ? 24 : (profile.academicLevel === 300) ? 20 : 18;
        const remainingCredits = creditLimit - totalCredits;

        const currentLevelPayment = payments.some(p => {
            const paymentLevel = Number(p.academicLevel);
            const profileLevel = Number(profile.academicLevel);
            const paymentSemester = String(p.semester).toUpperCase();
            const profileSemester = String(profile.semester).toUpperCase();
            const isCompleted = p.status === 'COMPLETED';

            return paymentLevel === profileLevel && 
                   paymentSemester === profileSemester && 
                   isCompleted;
        });

        const availableCoursesForEnrollment = courses.filter(
            c => String(c.academicLevel) === String(profile.academicLevel) && 
                 String(c.semester).toUpperCase() === String(profile.semester).toUpperCase()
        );

        const completedCredits = enrollments
            .filter(e => e.status === 'APPROVED' && e.grade && e.grade !== 'F')
            .reduce((sum, e) => sum + (e.course.creditUnit || 0), 0);

        return {
            approvedEnrollments,
            enrolledCourses,
            totalCredits,
            remainingCredits,
            creditLimit,
            currentLevelPayment,
            failedCourses,
            availableCoursesForEnrollment,
            completedCredits
        };
    }, [profile, enrollments, payments, courses, failedCourses]);

    useEffect(() => {
        if (showPaymentSuccess) {
            const timer = setTimeout(() => {
                setShowPaymentSuccess(false);
            }, 10000);
            return () => clearTimeout(timer);
        }
    }, [showPaymentSuccess]);

    if (isLoading || !profile || !derivedData) {
        return <DashboardSkeleton />;
    }

    const {
        enrolledCourses,
        totalCredits,
        remainingCredits,
        creditLimit,
        currentLevelPayment,
        approvedEnrollments,
        availableCoursesForEnrollment,
        completedCredits
    } = derivedData;

    return (
        <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col space-y-2">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        Welcome back, {profile.firstName}!
                    </h1>
                    <p className="text-sm md:text-base text-gray-600 capitalize">
                        {profile.matriculationNumber} • {profile.academicLevel} Level • {profile.semester?.toLowerCase()} Semester
                    </p>
                </div>

                {/* Payment Success Alert */}
                {(currentLevelPayment && showPaymentSuccess) && (
                    <Card className="border-2 border-green-300 bg-green-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-green-800">
                                <CheckCircle className="h-5 w-5" />
                                Payment Completed Successfully!
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-green-700 text-sm">
                                Your payment for {profile.academicLevel} Level - {profile.semester} Semester has been completed. 
                                You can now enroll in available courses below.
                            </p>
                        </CardContent>
                    </Card>
                )}
                
                {/* Failed Courses Alert */}
                {failedCourses.length > 0 && (
                    <Card className="border-2 border-red-300 bg-red-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-red-800">
                                <AlertTriangle className="h-5 w-5" />
                                Failed Courses - Retake Required
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <p className="text-red-700 text-sm mb-3">
                                    You have failed courses that must be retaken this semester:
                                </p>
                                {failedCourses.map((failedCourse) => (
                                    <div key={failedCourse.courseId} className="flex justify-between items-center p-2 bg-white rounded border">
                                        <div>
                                            <span className="font-medium">{failedCourse.courseCode}</span>
                                            <span className="text-sm text-gray-600 ml-2">{failedCourse.courseTitle}</span>
                                        </div>
                                        <Badge variant="destructive">Grade: F</Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Credit Unit Status */}
                <CreditStatus
                    studentProfile={profile}
                    currentCredits={totalCredits}
                    creditLimit={creditLimit}
                    remainingCredits={remainingCredits}
                />

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved Courses</CardTitle>
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{enrolledCourses.length}</div>
                            <p className="text-xs text-muted-foreground">
                                {totalCredits} total credits
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Payment Status</CardTitle>
                            <CreditCard className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {currentLevelPayment ? 'PAID' : 'PENDING'}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {profile.academicLevel} Level Fee
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="sm:col-span-2 xl:col-span-1">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed Credits</CardTitle>
                            <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{completedCredits}</div>
                            <p className="text-xs text-muted-foreground">
                                Out of 120 required
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Conditional Content Based on Payment Status */}
                {!currentLevelPayment ? (
                    <>
                        <PaymentSection
                            studentProfile={profile}
                            levelFee={getFeeForSemester()}
                            onPayment={handlePayment}
                            isProcessing={isProcessingPayment}
                        />
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-gray-600">
                                    <Lock className="h-5 w-5" />
                                    Course Enrollment Locked
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-center text-gray-500 py-8">
                                    Please complete your payment for the current semester to unlock course registration.
                                </p>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <>
                        <StudentPendingApprovals />
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Available Courses for Enrollment</CardTitle>
                                <CardDescription className="text-sm capitalize">
                                    Courses for {profile.academicLevel} Level - {profile.semester?.toLowerCase()} Semester
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {availableCoursesForEnrollment.slice(0, 6).map((course) => {
                                        const isFailedCourseRetake = failedCourses.some(fc => fc.courseCode === course.courseCode);
                                        return (
                                            <CourseReviewCard
                                                key={course.id}
                                                course={course}
                                                canReview={currentLevelPayment}
                                                isRetake={isFailedCourseRetake}
                                            />
                                        );
                                    })}
                                </div>
                                {availableCoursesForEnrollment.length === 0 && (
                                    <p className="text-gray-500 text-center py-8 text-sm">
                                        No courses available for enrollment at your current level and semester.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                        <EnrolledCourses
                            enrolledCourses={enrolledCourses}
                            approvedEnrollments={approvedEnrollments}
                            failedCourses={failedCourses}
                            hasPayment={currentLevelPayment}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;