// File: src/pages/Courses.tsx

import React, { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';
import { UserProfile, Course, Enrollment, Payment, FailedCourse } from '@/types';
import { CourseCard } from '@/components/CourseCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, BookOpen, CreditCard, GraduationCap, AlertTriangle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDebounce, useFilteredData } from '@/utils/performance';
import { CourseGridSkeleton } from '@/components/ui/loading-skeleton';

const Courses: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [courses, setCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [failedCourses, setFailedCourses] = useState<FailedCourse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [enrollmentLoading, setEnrollmentLoading] = useState<Set<number>>(new Set());
    
    // State to hold the fresh, up-to-date student profile from the API
    const [studentProfile, setStudentProfile] = useState<UserProfile | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [levelFilter, setLevelFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [semesterFilter, setSemesterFilter] = useState('all');

    const fetchAllData = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch all necessary data in parallel, including the fresh user profile
            const [allCourses, allEnrollments, allPayments, failedCoursesData, freshProfileResponse] = await Promise.all([
                ApiService.getAllCourses(),
                ApiService.getMyEnrollments(),
                ApiService.getMyPaymentHistory(),
                ApiService.getMyFailedCourses(),
                ApiService.getCurrentUserProfile(),
            ]);

            setCourses(allCourses);
            setEnrollments(allEnrollments);
            setPayments(allPayments);
            setFailedCourses(failedCoursesData);
          setStudentProfile(freshProfileResponse.userProfile);
            
        } catch (error: any) {
            console.error('Failed to fetch data:', error);
            toast.error(`Failed to load course data: ${error.message || 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user || user.role !== 'STUDENT') {
            navigate('/login');
            return;
        }
        fetchAllData();
    }, [user, navigate, fetchAllData, location.search]);

    // Set default filters based on student profile
    useEffect(() => {
        if (studentProfile) {
            setLevelFilter(studentProfile.academicLevel.toString());
            setSemesterFilter(studentProfile.semester);
        }
    }, [studentProfile]);

    const { 
        hasPayment, 
        currentCredits, 
        creditLimit, 
        remainingCredits, 
        availableCourses, 
        studentEnrollments,
        approvedEnrollments,
        pendingEnrollments,
        rejectedEnrollments
    } = useMemo(() => {
        if (!studentProfile) {
            return { 
                hasPayment: false, 
                currentCredits: 0, 
                creditLimit: 24, 
                remainingCredits: 24, 
                availableCourses: [], 
                studentEnrollments: [],
                approvedEnrollments: [],
                pendingEnrollments: [],
                rejectedEnrollments: []
            };
        }

        const studentEnrollments = enrollments.filter(e => e.user?.userId === studentProfile.userId);
        const approvedEnrollments = studentEnrollments.filter(e => e.status === 'APPROVED');
        const pendingEnrollments = studentEnrollments.filter(e => e.status === 'PENDING_APPROVAL');
        const rejectedEnrollments = studentEnrollments.filter(e => e.status === 'REJECTED');
        
        const hasPayment = payments.some(p => 
            p.academicLevel === studentProfile.academicLevel && 
            p.semester === studentProfile.semester && 
            p.status === 'COMPLETED'
        );
        
        const currentCredits = approvedEnrollments.reduce((sum, e) => sum + (e.course?.creditUnit || 0), 0);
        const creditLimit = (studentProfile.academicLevel === 100 || studentProfile.academicLevel === 200) ? 24 : 20;
        const remainingCredits = creditLimit - currentCredits;
        
        const availableCourses = courses.filter(course =>
            course.academicLevel === studentProfile.academicLevel &&
            course.semester === studentProfile.semester
        );
        
        return { 
            hasPayment, 
            currentCredits, 
            creditLimit, 
            remainingCredits, 
            availableCourses, 
            studentEnrollments,
            approvedEnrollments,
            pendingEnrollments,
            rejectedEnrollments
        };
    }, [studentProfile, enrollments, payments, courses]);

    const debouncedSearchTerm = useDebounce(searchTerm, 300); 
    const filteredCourses = useFilteredData(
        availableCourses,
        {
            searchTerm: debouncedSearchTerm,
            level: levelFilter,
            courseType: typeFilter,
            semester: semesterFilter
        },
        ['title', 'courseCode', 'description']
    );

    const enrollInCourse = async (courseId: number) => {
        if (!studentProfile) {
            toast.error('Student profile not found. Please refresh the page.');
            return;
        }

        // Check if already enrolling this course
        if (enrollmentLoading.has(courseId)) {
            toast.warning('Enrollment request already in progress...');
            return;
        }

        // Find the course
        const course = courses.find(c => c.id === courseId);
        if (!course) {
            toast.error('Course not found.');
            return;
        }

        // Check if already enrolled
        const alreadyEnrolled = studentEnrollments.some(e => e.course?.id === courseId);
        if (alreadyEnrolled) {
            toast.error('You are already enrolled in this course.');
            return;
        }

        // Check credit limit
        const newTotalCredits = currentCredits + (course.creditUnit || 0);
        if (newTotalCredits > creditLimit) {
            toast.error(`Enrolling in this course would exceed your credit limit. You would have ${newTotalCredits} credits out of ${creditLimit} allowed.`);
            return;
        }

        // Check payment status
        if (!hasPayment) {
            toast.error('Please complete your payment before enrolling in courses.');
            return;
        }

        // Set loading state
        setEnrollmentLoading(prev => new Set(prev).add(courseId));

        try {
            await ApiService.requestEnrollment({ courseId });
            toast.success(`Enrollment request for ${course.courseCode} submitted successfully! Awaiting admin approval.`);
            
            // Refresh data to show pending status
            await fetchAllData();
            
        } catch (error: any) {
            console.error('Enrollment error:', error);
            
            // More specific error handling
            if (error.message?.includes('already enrolled') || error.message?.includes('AlreadyEnrolled')) {
                toast.error('You are already enrolled in this course.');
            } else if (error.message?.includes('payment') || error.message?.includes('Payment')) {
                toast.error('Payment verification failed. Please ensure your payment is complete.');
            } else if (error.message?.includes('credit') || error.message?.includes('Credit')) {
                toast.error('Credit limit exceeded. Cannot enroll in this course.');
            } else if (error.message?.includes('prerequisite') || error.message?.includes('Prerequisite')) {
                toast.warning('Enrollment submitted but you may be missing prerequisites. Admin review required.');
            } else {
                toast.error(error.message || 'Failed to submit enrollment request. Please try again.');
            }
        } finally {
            // Clear loading state
            setEnrollmentLoading(prev => {
                const newSet = new Set(prev);
                newSet.delete(courseId);
                return newSet;
            });
        }
    };

    const getEnrollmentStatus = useCallback((courseId: number): 'pending' | 'approved' | 'rejected' | 'none' => {
        const enrollment = studentEnrollments.find(e => e.course?.id === courseId);
        if (!enrollment) return 'none';
        
        switch (enrollment.status) {
            case 'APPROVED': return 'approved';
            case 'PENDING_APPROVAL': return 'pending';
            case 'REJECTED': return 'rejected';
            default: return 'none';
        }
    }, [studentEnrollments]);

    const getRejectedReason = useCallback((courseId: number): string | undefined => {
        const enrollment = rejectedEnrollments.find(e => e.course?.id === courseId);
        return enrollment?.comment;
    }, [rejectedEnrollments]);

    const isRetakeCourse = useCallback((courseCode: string): boolean => {
        return failedCourses.some(fc => fc.courseCode === courseCode);
    }, [failedCourses]);

    const clearFilters = useCallback(() => {
        setSearchTerm('');
        setLevelFilter('all');
        setTypeFilter('all');
        setSemesterFilter('all');
    }, []);

    const uniqueLevels = useMemo(() => [...new Set(courses.map(course => course.academicLevel))], [courses]);
    const uniqueTypes = useMemo(() => [...new Set(courses.map(course => course.courseType))], [courses]);
    const uniqueSemesters = useMemo(() => [...new Set(courses.map(course => course.semester))], [courses]);

    if (isLoading || !studentProfile) {
        return <CourseGridSkeleton />;
    }

    const EnrolledCoursesTab = () => (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <GraduationCap className="h-5 w-5" />
                    Enrolled Courses ({approvedEnrollments.length})
                </CardTitle>
                <CardDescription>Your confirmed courses for this semester</CardDescription>
            </CardHeader>
            <CardContent>
                {approvedEnrollments.length > 0 ? (
                    <div className="space-y-3">
                        {approvedEnrollments.map((enrollment) => {
                            const course = enrollment.course;
                            const isFailedRetake = isRetakeCourse(course.courseCode);
                            return (
                                <div key={enrollment.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h4 className="font-medium">{course.courseCode}</h4>
                                            <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'}>
                                                {course.courseType}
                                            </Badge>
                                            {isFailedRetake && (
                                                <Badge variant="destructive">
                                                    Retake
                                                </Badge>
                                            )}
                                            {enrollment.grade && (
                                                <Badge variant={enrollment.grade === 'F' ? 'destructive' : 'default'}>
                                                    Grade: {enrollment.grade}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 break-words">{course.title}</p>
                                    </div>
                                    <div className="text-left sm:text-right flex-shrink-0">
                                        <p className="text-sm font-medium">{course.creditUnit} credits</p>
                                        <p className="text-xs text-gray-500">{course.academicLevel} Level</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8 text-sm">
                        {hasPayment
                            ? "No approved courses yet. Check your pending approvals."
                            : "Make payment first to access course registration."
                        }
                    </p>
                )}
            </CardContent>
        </Card>
    );

    const PendingCoursesTab = () => (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    Pending Approvals ({pendingEnrollments.length})
                </CardTitle>
                <CardDescription>Courses waiting for admin approval</CardDescription>
            </CardHeader>
            <CardContent>
                {pendingEnrollments.length > 0 ? (
                    <div className="space-y-3">
                        {pendingEnrollments.map((enrollment) => {
                            const course = enrollment.course;
                            const isFailedRetake = isRetakeCourse(course.courseCode);
                            return (
                                <div key={enrollment.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg space-y-2 sm:space-y-0">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h4 className="font-medium">{course.courseCode}</h4>
                                            <Badge variant="secondary">PENDING</Badge>
                                            <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'}>
                                                {course.courseType}
                                            </Badge>
                                            {isFailedRetake && (
                                                <Badge variant="destructive">Retake</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 break-words">{course.title}</p>
                                        {enrollment.comment && (
                                            <p className="text-xs text-amber-600 mt-1">{enrollment.comment}</p>
                                        )}
                                    </div>
                                    <div className="text-left sm:text-right flex-shrink-0">
                                        <p className="text-sm font-medium">{course.creditUnit} credits</p>
                                        <p className="text-xs text-gray-500">{course.academicLevel} Level</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8 text-sm">
                        No pending enrollments.
                    </p>
                )}
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6 p-4 lg:p-6">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Course Catalog</h1>
                <p className="text-gray-600 capitalize">
                    Browse and enroll in available courses for {studentProfile.academicLevel} Level - {studentProfile.semester.toLowerCase()} Semester
                </p>
            </div>

            {/* Credit Status Card */}
            <Card className="border-blue-300 bg-blue-50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg text-blue-800">
                        <CreditCard className="h-5 w-5" />
                        Registration Status
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="text-center">
                            <p className="font-semibold text-lg">{currentCredits}</p>
                            <p className="text-gray-600">Current Credits</p>
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-lg">{creditLimit}</p>
                            <p className="text-gray-600">Max Limit</p>
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-lg text-green-600">{remainingCredits}</p>
                            <p className="text-gray-600">Remaining</p>
                        </div>
                        <div className="text-center">
                            <Badge variant={hasPayment ? 'default' : 'destructive'}>
                                {hasPayment ? 'Payment Complete' : 'Payment Required'}
                            </Badge>
                        </div>
                    </div>
                    {!hasPayment && (
                        <p className="text-red-700 text-sm mt-3 text-center">
                            📋 Complete your payment to enable course enrollment
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Tabs for different views */}
            <Tabs defaultValue="catalog" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="catalog">Course Catalog</TabsTrigger>
                    <TabsTrigger value="enrolled">Enrolled ({approvedEnrollments.length})</TabsTrigger>
                    <TabsTrigger value="pending">Pending ({pendingEnrollments.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="enrolled" className="space-y-4">
                    <EnrolledCoursesTab />
                </TabsContent>

                <TabsContent value="pending" className="space-y-4">
                    <PendingCoursesTab />
                </TabsContent>

                <TabsContent value="catalog" className="space-y-4">
                    {hasPayment ? (
                        <>
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <Filter className="h-5 w-5" /> Search & Filter Courses
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col lg:flex-row gap-4">
                                        <div className="flex-1 relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                            <Input
                                                placeholder="Search courses by title or code..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <Select value={levelFilter} onValueChange={setLevelFilter}>
                                                <SelectTrigger className="w-full sm:w-32">
                                                    <SelectValue placeholder="Level" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Levels</SelectItem>
                                                    {uniqueLevels.map(level => (
                                                        <SelectItem key={level} value={level.toString()}>{level}L</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                                <SelectTrigger className="w-full sm:w-32">
                                                    <SelectValue placeholder="Type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Types</SelectItem>
                                                    {uniqueTypes.map(type => (
                                                        <SelectItem key={type} value={type}>{type}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                                                <SelectTrigger className="w-full sm:w-40">
                                                    <SelectValue placeholder="Semester" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Semesters</SelectItem>
                                                    {uniqueSemesters.map(semester => (
                                                        <SelectItem key={semester} value={semester}>{semester}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Button variant="outline" onClick={clearFilters} className="w-full sm:w-auto">
                                                Clear Filters
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Suspense fallback={<CourseGridSkeleton />}>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 lg:gap-6">
                                    {filteredCourses.map((course) => (
                                        <CourseCard
                                            key={course.id}
                                            course={course}
                                            enrollmentStatus={getEnrollmentStatus(course.id)}
                                            onRequestEnrollment={() => enrollInCourse(course.id)}
                                            canEnroll={hasPayment && !enrollmentLoading.has(course.id)}
                                            isLoading={enrollmentLoading.has(course.id)}
                                            rejectedReason={getRejectedReason(course.id)}
                                            isRetake={isRetakeCourse(course.courseCode)}
                                        />
                                    ))}
                                </div>
                            </Suspense>

                            {filteredCourses.length === 0 && (
                                <Card>
                                    <CardContent className="text-center py-12">
                                        <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium">No courses found</h3>
                                        <p className="text-gray-500">No courses are available for your current level and semester.</p>
                                    </CardContent>
                                </Card>
                            )}
                        </>
                    ) : (
                        <Card>
                            <CardContent className="text-center py-12">
                                <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium">Payment Required</h3>
                                <p className="text-gray-500">Complete your payment to access the course catalog.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default Courses;