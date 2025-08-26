import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ApiService } from '@/services/api.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Users, Eye, Mail, User, CheckCircle, XCircle, Clock, BookOpen } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { UserProfile, Course, Enrollment, PagedResponse } from '@/types';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';
import { useNavigate } from 'react-router-dom';

const AdminStudents: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [allStudents, setAllStudents] = useState<UserProfile[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [searchMatric, setSearchMatric] = useState('');
    const [foundStudent, setFoundStudent] = useState<UserProfile | null>(null);
    const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
    const [processingActions, setProcessingActions] = useState<Record<number, 'approved' | 'rejected'>>({});
    const [completedActions, setCompletedActions] = useState({ approved: 0, rejected: 0 });

    const fetchAllData = useCallback(async () => {
        try {
            const [studentsResponse, allCourses, allEnrollments] = await Promise.all([
                ApiService.getAllStudents(),
                ApiService.getAllCourses(),
                ApiService.getAllEnrollments()
            ]);

            // Ensure studentsResponse is an array
            console.log('Students response:', studentsResponse);
            
            // Helper function to extract array from various response structures
            const extractArray = (response: any): any[] => {
                if (Array.isArray(response)) {
                    return response;
                }
                if (response && typeof response === 'object') {
                    if (Array.isArray(response.data)) {
                        return response.data;
                    }
                    if (Array.isArray(response.content)) {
                        return response.content;
                    }
                    if (Array.isArray(response.items)) {
                        return response.items;
                    }
                }
                return [];
            };

            const studentsArray = extractArray(studentsResponse) as UserProfile[];
            const coursesArray = extractArray(allCourses) as Course[];
            const enrollmentsArray = extractArray(allEnrollments) as Enrollment[];

            setAllStudents(studentsArray);
            setCourses(coursesArray);
            setEnrollments(enrollmentsArray);
        } catch (error: any) {
            console.error('Error fetching admin data:', error);
            toast.error(`Failed to load admin data: ${error.message}`);
            // Set default empty arrays on error
            setAllStudents([]);
            setCourses([]);
            setEnrollments([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') {
            navigate('/login');
        } else {
            fetchAllData();
        }
    }, [user, navigate, fetchAllData]);

    const handleSearchStudent = useCallback(async () => {
        if (!searchMatric.trim()) {
            toast.error('Please enter a matric number');
            return;
        }

        try {
            const student = await ApiService.getStudentByMatric(searchMatric);
            if (student) {
                setFoundStudent(student);
                toast.success('Student found!');
            } else {
                setFoundStudent(null);
                toast.error('Student not found');
            }
        } catch (error) {
            setFoundStudent(null);
            toast.error('Student not found');
        }
    }, [searchMatric]);

    const viewStudentDetails = useCallback((student: UserProfile) => {
        setSelectedStudent(student);
    }, []);

    const getStudentCourses = useCallback((studentId: number) => {
        const studentEnrollments = enrollments.filter(e => e.user.userId === studentId);
        return studentEnrollments.map(enrollment => {
            const course = courses.find(c => c.id === enrollment.course.id);
            return { ...enrollment, course };
        });
    }, [enrollments, courses]);
    
    const handleApproveEnrollment = async (enrollmentId: number) => {
        try {
            setProcessingActions(prev => ({ ...prev, [enrollmentId]: 'approved' }));
            await ApiService.updateEnrollmentStatus(enrollmentId, 'APPROVED');
            toast.success('Enrollment approved!');
            setCompletedActions(prev => ({ ...prev, approved: prev.approved + 1 }));
            await fetchAllData();
        } catch (error) {
            toast.error('Failed to approve enrollment.');
        } finally {
            setProcessingActions(prev => {
                const newState = { ...prev };
                delete newState[enrollmentId];
                return newState;
            });
        }
    };

    const handleRejectEnrollment = async (enrollmentId: number) => {
        try {
            setProcessingActions(prev => ({ ...prev, [enrollmentId]: 'rejected' }));
            await ApiService.updateEnrollmentStatus(enrollmentId, 'REJECTED', 'Rejected by admin');
            toast.info('Enrollment rejected.');
            setCompletedActions(prev => ({ ...prev, rejected: prev.rejected + 1 }));
            await fetchAllData();
        } catch (error) {
            toast.error('Failed to reject enrollment.');
        } finally {
            setProcessingActions(prev => {
                const newState = { ...prev };
                delete newState[enrollmentId];
                return newState;
            });
        }
    };

    const handleCancelDialog = () => {
        setSelectedStudent(null);
        setProcessingActions({});
        setCompletedActions({ approved: 0, rejected: 0 });
    };

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    // Safety check to ensure allStudents is an array before rendering
    if (!Array.isArray(allStudents)) {
        console.error('allStudents is not an array:', allStudents);
        return (
            <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="text-center">
                                <p className="text-red-600">Error loading students data. Please refresh the page.</p>
                                <Button onClick={fetchAllData} className="mt-4">
                                    Retry Loading Data
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Student Management</h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">Search and manage student records and course approvals</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Search Student</CardTitle>
                        <CardDescription className="text-sm">Find student by matriculation number</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <Input
                                placeholder="Enter matriculation number (e.g., CSC/2023/001)"
                                value={searchMatric}
                                onChange={(e) => setSearchMatric(e.target.value)}
                                className="flex-1"
                            />
                            <Button onClick={handleSearchStudent} className="w-full sm:w-auto">
                                <Search className="h-4 w-4 mr-2" />
                                Search
                            </Button>
                        </div>
                        {foundStudent && (
                            <Card className="border-blue-200 bg-blue-50 mt-4">
                                <CardContent className="pt-4">
                                    <div className="flex flex-col sm:flex-row items-start gap-4">
                                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                            <User className="h-8 w-8 text-gray-400" />
                                        </div>
                                        <div className="flex-1 w-full">
                                            <h3 className="font-medium text-lg">{foundStudent.firstName} {foundStudent.lastName}</h3>
                                            <p className="text-sm text-gray-600 break-all">{foundStudent.email}</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 mt-2 text-sm">
                                                <div><strong>Matric No:</strong> {foundStudent.matriculationNumber}</div>
                                                <div><strong>Level:</strong> {foundStudent.academicLevel}</div>
                                                <div><strong>Semester:</strong> {foundStudent.semester}</div>
                                                <div><strong>Academic Year:</strong> {foundStudent.currentAcademicYear}</div>
                                            </div>
                                            <Button 
                                                className="mt-3 w-full sm:w-auto" 
                                                size="sm" 
                                                onClick={() => viewStudentDetails(foundStudent)}
                                            >
                                                <Eye className="h-4 w-4 mr-1" />
                                                View Full Details
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">All Students</CardTitle>
                        <CardDescription className="text-sm">Complete list of registered students ({allStudents.length} students)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {allStudents.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500">No students found.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {allStudents.map((student) => {
                                    const studentCourses = getStudentCourses(student.userId);
                                    const pendingCount = studentCourses.filter(sc => sc.status === 'PENDING_APPROVAL').length;
                                    
                                    return (
                                        <div key={student.userId} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-lg hover:bg-gray-50 space-y-3 sm:space-y-0">
                                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <User className="h-6 w-6 text-gray-400" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium truncate">{student.firstName} {student.lastName}</h4>
                                                    <p className="text-sm text-gray-600 truncate">
                                                        Matric: {student.matriculationNumber}
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {student.email} • {student.academicLevel} • {student.semester}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                                {pendingCount > 0 && (
                                                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xs">
                                                        {pendingCount} Pending
                                                    </Badge>
                                                )}
                                                <Button 
                                                    variant="outline" 
                                                    size="sm"
                                                    onClick={() => viewStudentDetails(student)}
                                                    className="w-full sm:w-auto"
                                                >
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    View Details
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Dialog open={!!selectedStudent} onOpenChange={handleCancelDialog}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto mx-4">
                        <DialogHeader>
                            <DialogTitle className="text-lg">Student Details & Course Requests</DialogTitle>
                            <DialogDescription className="text-sm">Complete information and course enrollment requests</DialogDescription>
                        </DialogHeader>
                        {selectedStudent && (
                            <div className="space-y-6">
                                {(completedActions.approved > 0 || completedActions.rejected > 0) && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="h-5 w-5 text-green-600" />
                                            <p className="text-green-800 font-medium">
                                                Actions completed: {completedActions.approved} approved, {completedActions.rejected} rejected.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 bg-gray-50 rounded-lg">
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                        <User className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400" />
                                    </div>
                                    <div className="flex-1 w-full">
                                        <h3 className="text-lg sm:text-xl font-bold">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                                        <p className="text-gray-600 break-all">{selectedStudent.email}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 mt-2 text-sm">
                                            <div><strong>Matric No:</strong> {selectedStudent.matriculationNumber}</div>
                                            <div><strong>Level:</strong> {selectedStudent.academicLevel}</div>
                                            <div><strong>Semester:</strong> {selectedStudent.semester}</div>
                                            <div><strong>Academic Year:</strong> {selectedStudent.currentAcademicYear}</div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium text-lg mb-4">Course Enrollment Requests</h4>
                                    <div className="space-y-3">
                                        {getStudentCourses(selectedStudent.userId).map(({ course, status, id: enrollmentId, enrolledAt, adminComment }) => (
                                            <div key={enrollmentId} className="flex flex-col lg:flex-row justify-between items-start lg:items-center p-4 border rounded-lg space-y-3 lg:space-y-0">
                                                <div className="flex-1 w-full">
                                                    <div className="flex flex-wrap items-center gap-3 mb-2">
                                                        <Badge variant="outline">{course?.courseCode}</Badge>
                                                        <span className="font-medium text-sm sm:text-base">{course?.title}</span>
                                                        <Badge variant={
                                                            status === 'APPROVED' ? 'default' :
                                                            status === 'PENDING_APPROVAL' ? 'secondary' :
                                                            'destructive'
                                                        }>
                                                            {status === 'APPROVED' ? <CheckCircle className="h-3 w-3 mr-1" /> :
                                                             status === 'PENDING_APPROVAL' ? <Clock className="h-3 w-3 mr-1" /> :
                                                             <XCircle className="h-3 w-3 mr-1" />}
                                                            {status}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-gray-600">
                                                        <strong>Credits:</strong> {course?.creditUnit} • 
                                                        <strong> Department:</strong> {course?.department} • 
                                                        <strong> Level:</strong> {course?.academicLevel}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Requested: {new Date(enrolledAt).toLocaleDateString()}
                                                    </p>
                                                    {adminComment && (
                                                        <p className="text-xs text-red-600 mt-1">
                                                            <strong>Rejection Reason:</strong> {adminComment}
                                                        </p>
                                                    )}
                                                </div>
                                                
                                                {status === 'PENDING_APPROVAL' && !processingActions[enrollmentId] && (
                                                    <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleApproveEnrollment(enrollmentId)}
                                                            className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                                                        >
                                                            <CheckCircle className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleRejectEnrollment(enrollmentId)}
                                                            className="w-full sm:w-auto"
                                                        >
                                                            <XCircle className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
                                                
                                                {processingActions[enrollmentId] && (
                                                    <div className="w-full sm:w-auto text-sm">
                                                        <Badge variant="secondary" className="w-full sm:w-auto animate-pulse">
                                                            Processing...
                                                        </Badge>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                        <DialogFooter className="mt-6">
                            <Button onClick={handleCancelDialog}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};

export default AdminStudents;