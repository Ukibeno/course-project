import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserProfile, Course, Enrollment, CourseReview, PagedResponse } from '@/types';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, Eye, CheckCircle, XCircle, EyeOff, GraduationCap, Star, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GradeRecordingModal } from '@/components/GradeRecordingModal';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';

const AdminDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
    const [stats, setStats] = useState({ totalCourses: 0, totalStudents: 0, pendingApprovals: 0, totalReviews: 0 });
    const [pendingEnrollments, setPendingEnrollments] = useState<Enrollment[]>([]);
    const [approvedEnrollments, setApprovedEnrollments] = useState<Enrollment[]>([]);
    const [allReviews, setAllReviews] = useState<CourseReview[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [allStudents, setAllStudents] = useState<UserProfile[]>([]);

    const [expandedStudents, setExpandedStudents] = useState<Set<string>>(new Set());
    const [gradeModalOpen, setGradeModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | null>(null);
    const [showAllReviews, setShowAllReviews] = useState(false);
    const [recentlyUpdatedGrades, setRecentlyUpdatedGrades] = useState<Set<string>>(new Set());

    const fetchAllData = useCallback(async () => {
        try {
            const 
            [profile, studentsPage, fetchedCourses, allEnrollments, fetchedReviews] = await Promise.all([
                ApiService.getCurrentUserProfile(),
                ApiService.getAllStudents(),
                ApiService.getAllCourses(),
                ApiService.getAllEnrollments(),
                ApiService.getAllReviews()
            ]);

            setAdminProfile(profile.userProfile);
            setAllStudents(studentsPage);
            setCourses(fetchedCourses);
            setAllReviews(fetchedReviews);

            const pending = allEnrollments.filter(e => e.status === 'PENDING_APPROVAL');
            const approved = allEnrollments.filter(e => e.status === 'APPROVED');
            
            setPendingEnrollments(pending);
            setApprovedEnrollments(approved);

            setStats({
                totalStudents: studentsPage.length,
                totalCourses: fetchedCourses.length,
                pendingApprovals: pending.length,
                totalReviews: fetchedReviews.length
            });

        } catch (error: any) {
            toast.error(`Failed to load admin data: ${error.message}`);
            // logout();
        } finally {
            setIsLoading(false);
        }
    }, [logout, setAdminProfile, setAllStudents, setAllReviews, setCourses, setPendingEnrollments, setApprovedEnrollments, setStats]);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') {
            navigate('/login');
            return;
        }
        fetchAllData();
    }, [user, navigate, logout, fetchAllData]);

    const handleApprove = async (enrollmentId: number) => {
        try {
            await ApiService.updateEnrollmentStatus(enrollmentId, 'APPROVED');
            toast.success('Enrollment approved successfully!');
            await fetchAllData();
        } catch (error: any) {
            toast.error(`Failed to approve enrollment: ${error.message}`);
        }
    };
    
    const handleReject = async (enrollmentId: number) => {
        try {
            await ApiService.updateEnrollmentStatus(enrollmentId, 'REJECTED', 'Rejected by admin');
            toast.info('Enrollment rejected.');
            await fetchAllData();
        } catch (error: any) {
            toast.error(`Failed to reject enrollment: ${error.message}`);
        }
    };
    
    const toggleStudentExpansion = (studentId: string) => {
        const newExpanded = new Set(expandedStudents);
        newExpanded.has(studentId) ? newExpanded.delete(studentId) : newExpanded.add(studentId);
        setExpandedStudents(newExpanded);
    };

    const handleRecordGrade = (enrollment: Enrollment) => {
        setSelectedStudent(enrollment.user);
        setSelectedCourse(enrollment.course);
        setSelectedEnrollmentId(enrollment.id);
        setGradeModalOpen(true);
    };

     const handleGradeRecorded = async (grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F') => {
        if (!selectedEnrollmentId || !selectedStudent || !selectedCourse) return;

        try {
            await ApiService.assignGrade(selectedEnrollmentId, { grade });
            toast.success('Grade recorded successfully!');
            await fetchAllData(); // Refresh data to show the updated grade status
        } catch (error: any) {
            toast.error(`Failed to record grade: ${error.message}`);
        } finally {
            setGradeModalOpen(false);
            setSelectedStudent(null);
            setSelectedCourse(null);
            setSelectedEnrollmentId(null);
        }
    };

    const { pendingByStudent, approvedByStudent } = useMemo(() => {
        const pending = pendingEnrollments.reduce((acc, enrollment) => {
            const userId = enrollment.user.userId.toString();
            if (!acc[userId]) acc[userId] = [];
            acc[userId].push(enrollment);
            return acc;
        }, {} as Record<string, Enrollment[]>);

        const approved = approvedEnrollments.reduce((acc, enrollment) => {
            const userId = enrollment.user.userId.toString();
            if (!acc[userId]) acc[userId] = [];
            acc[userId].push(enrollment);
            return acc;
        }, {} as Record<string, Enrollment[]>);

        return { pendingByStudent: pending, approvedByStudent: approved };
    }, [pendingEnrollments, approvedEnrollments]);

    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }, (_, index) => (
            <Star
                key={index}
                className={`h-4 w-4 ${index < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
            />
        ));
    };

    if (isLoading || !adminProfile) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="space-y-6 p-4 lg:p-6">
            <div className="space-y-2">
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600 text-sm lg:text-base">Welcome, {adminProfile.firstName}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 lg:gap-6">
                <Card><CardHeader><CardTitle>Total Courses</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.totalCourses}</div></CardContent></Card>
                <Card><CardHeader><CardTitle>Total Students</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.totalStudents}</div></CardContent></Card>
                <Card><CardHeader><CardTitle>Pending Approvals</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.pendingApprovals}</div></CardContent></Card>
                <Card><CardHeader><CardTitle>Active Enrollments</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{approvedEnrollments.length}</div></CardContent></Card>
                <Card><CardHeader><CardTitle>Course Reviews</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.totalReviews}</div></CardContent></Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><Eye className="h-5 w-5" />Student Pending Course Requests</CardTitle>
                    <CardDescription>Review student enrollment requests grouped by student</CardDescription>
                </CardHeader>
                <CardContent>
                    {Object.keys(pendingByStudent).length > 0 ? (
                        <div className="space-y-4">
                            {Object.entries(pendingByStudent).map(([userId, studentEnrollments]) => {
                                const student = studentEnrollments[0].user;
                                const isExpanded = expandedStudents.has(userId);
                                return (
                                    <div key={userId} className="border rounded-lg p-4 bg-gray-50">
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <Users className="h-6 w-6 text-gray-400" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-medium truncate">{student.firstName} {student.lastName}</h4>
                                                    <p className="text-sm text-gray-600 truncate">{student.matriculationNumber} • {student.academicLevel} Level</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                <Badge variant="secondary" className="text-xs">{studentEnrollments.length} pending request{studentEnrollments.length > 1 ? 's' : ''}</Badge>
                                                <Button size="sm" variant="outline" onClick={() => toggleStudentExpansion(userId)}>
                                                    {isExpanded ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                                                    {isExpanded ? 'Hide Details' : 'View Details'}
                                                </Button>
                                            </div>
                                        </div>
                                        {isExpanded && (
                                            <div className="mt-4 space-y-3">
                                                {studentEnrollments.map((enrollment) => (
                                                    <div key={enrollment.id} className="flex flex-col lg:flex-row lg:items-center justify-between p-3 bg-white rounded border space-y-3 lg:space-y-0">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                <Badge variant="outline">{enrollment.course.courseCode}</Badge>
                                                                <span className="font-medium truncate">{enrollment.course.title}</span>
                                                            </div>
                                                            <p className="text-xs text-gray-500">Requested: {new Date(enrollment.enrolledAt).toLocaleDateString()}</p>
                                                        </div>
                                                        <div className="flex flex-col sm:flex-row gap-2">
                                                            <Button size="sm" onClick={() => handleApprove(enrollment.id)} className="bg-green-600 hover:bg-green-700"><CheckCircle className="h-4 w-4 mr-1" />Approve</Button>
                                                            <Button size="sm" variant="destructive" onClick={() => handleReject(enrollment.id)}><XCircle className="h-4 w-4 mr-1" />Reject</Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <Eye className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                            <p>No pending enrollment requests</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><GraduationCap className="h-5 w-5" />Grade Recording</CardTitle>
                    <CardDescription>Record grades for approved student enrollments</CardDescription>
                </CardHeader>
                <CardContent>
                    {Object.keys(approvedByStudent).length > 0 ? (
                        <div className="space-y-4">
                            {Object.entries(approvedByStudent).map(([userId, studentEnrollments]) => {
                                const student = studentEnrollments[0].user;
                                const isExpanded = expandedStudents.has(`grade-${userId}`);
                                return (
                                    <div key={`grade-${userId}`} className="border rounded-lg p-4 bg-gray-50">
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0"><Users className="h-6 w-6 text-gray-400" /></div>
                                                <div className="min-w-0">
                                                    <h4 className="font-medium truncate">{student.firstName} {student.lastName}</h4>
                                                    <p className="text-sm text-gray-600 truncate">{student.matriculationNumber} • {student.academicLevel} Level</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                <Badge variant="default" className="text-xs">{studentEnrollments.length} approved course{studentEnrollments.length > 1 ? 's' : ''}</Badge>
                                                <Button size="sm" variant="outline" onClick={() => toggleStudentExpansion(`grade-${userId}`)}>
                                                    {isExpanded ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                                                    {isExpanded ? 'Hide Courses' : 'View Courses'}
                                                </Button>
                                            </div>
                                        </div>
                                        {isExpanded && (
                                            <div className="mt-4 space-y-3">
                                                {studentEnrollments.map((enrollment) => {
                                                    const course = enrollment.course;
                                                    const gradeKey = `${userId}-${course.id}`;
                                                    const isRecentlyUpdated = recentlyUpdatedGrades.has(gradeKey);
                                                    const isGraded = enrollment.status === 'APPROVED' && enrollment.grade;
                                                    return (
                                                        <div key={enrollment.id} className={`flex flex-col lg:flex-row lg:items-center justify-between p-3 rounded border space-y-3 lg:space-y-0 transition-all duration-500 ${isRecentlyUpdated ? 'bg-green-50 border-green-300' : isGraded ? 'bg-gray-50 border-gray-200' : 'bg-white'}`}>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                    <Badge variant="outline">{course.courseCode}</Badge>
                                                                    <span className="font-medium truncate">{course.title}</span>
                                                                    {enrollment.grade && (<Badge variant={enrollment.grade === 'F' ? 'destructive' : 'default'}>Grade: {enrollment.grade}</Badge>)}
                                                                    {isRecentlyUpdated && (<Badge variant="secondary" className="bg-green-100 text-green-800">✓ Grade Recorded!</Badge>)}
                                                                </div>
                                                                <p className="text-sm text-gray-500">{course.creditUnit} credits • {course.department} • {course.academicLevel} Level</p>
                                                            </div>
                                                            <Button size="sm" onClick={() => handleRecordGrade(enrollment)} disabled={!!isGraded} className={`w-full sm:w-auto ${isGraded ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
                                                                <GraduationCap className="h-4 w-4 mr-1" />
                                                                {isGraded ? 'Already Graded' : 'Record Grade'}
                                                            </Button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <GraduationCap className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                            <p>No approved enrollments to grade</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Grade Recording Modal */}
            {selectedStudent && selectedCourse && selectedEnrollmentId && (
                <GradeRecordingModal
                    isOpen={gradeModalOpen}
                    onClose={() => {
                        setGradeModalOpen(false);
                        setSelectedStudent(null);
                        setSelectedCourse(null);
                        setSelectedEnrollmentId(null);
                    }}
                    student={selectedStudent}
                    course={selectedCourse}
                    enrollmentId={selectedEnrollmentId}
                    onGradeRecorded={handleGradeRecorded}
                />
            )}
        </div>
    );
};

export default AdminDashboard;