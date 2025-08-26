// File: src/pages/Schedule.tsx

import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Users, Calendar, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { UserProfile, Enrollment, Course } from '@/types';
import { ApiService } from '@/services/api.service';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';

const Schedule: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (user.role !== 'STUDENT') {
            navigate('/admin/dashboard');
            return;
        }

        const fetchScheduleData = async () => {
            try {
                const [userProfile, userEnrollments] = await Promise.all([
                    ApiService.getCurrentUserProfile(),
                    ApiService.getMyEnrollments(),
                ]);

                setProfile(userProfile.userProfile);
                setEnrollments(userEnrollments);
            } catch (error: any) {
                toast.error(`Failed to load schedule: ${error.message}`);
                logout();
            } finally {
                setIsLoading(false);
            }
        };

        fetchScheduleData();
    }, [user, navigate, logout]);

    const derivedData = useMemo(() => {
        if (!profile) return null;

        const approvedEnrollments = enrollments.filter(e => e.status === 'APPROVED');
        const enrolledCourses = approvedEnrollments.map(e => e.course);
        const totalCredits = enrolledCourses.reduce((sum, course) => sum + course.creditUnit, 0);

        return {
            enrolledCourses,
            totalCredits,
        };
    }, [profile, enrollments]);

    if (isLoading || !profile || !derivedData) {
        return <DashboardSkeleton />;
    }

    const { enrolledCourses, totalCredits } = derivedData;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">My Schedule</h1>
                <p className="text-gray-600 mt-1">Overview of your enrolled courses for the semester</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Enrolled Courses</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{enrolledCourses.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalCredits}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Academic Level</CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{profile.academicLevel} Level</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Enrolled Courses</CardTitle>
                    <CardDescription>Your current course schedule</CardDescription>
                </CardHeader>
                <CardContent>
                    {enrolledCourses.length > 0 ? (
                        <div className="space-y-4">
                            {enrolledCourses.map((course) => (
                                <div key={course.id} className="flex justify-between items-center p-4 border rounded-lg">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-medium text-lg">{course.courseCode}</h4>
                                            <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'}>
                                                {course.courseType}
                                            </Badge>
                                            <Badge variant="outline">{course.academicLevel} Level</Badge>
                                        </div>
                                        <p className="text-gray-900 font-medium mb-1">{course.title}</p>
                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                            <div className="flex items-center space-x-1">
                                                <BookOpen className="h-4 w-4" />
                                                <span>{course.creditUnit} credits</span>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Users className="h-4 w-4" />
                                                <span>{course.department}</span>
                                            </div>
                                        </div>
                                        {course.prerequisites.length > 0 && (
                                            <p className="text-xs text-orange-600 mt-1">
                                                Prerequisites: {course.prerequisites.join(', ')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500">No courses enrolled yet.</p>
                            <p className="text-sm text-gray-400 mt-1">Visit the Courses page to enroll in courses.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Schedule;