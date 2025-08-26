
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Clock, CheckCircle, XCircle, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Enrollment } from '@/types'; // Use the correct, standardized types
import { ApiService } from '@/services/api.service'; // Use the real API service

export const StudentPendingApprovals: React.FC = () => {
    const { user } = useAuth();
    
    // State to hold real data fetched from the backend
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // State for UI interactions (dismissing notifications)
    const [dismissedIds, setDismissedIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        // Fetch the user's enrollments when the component mounts
        const fetchEnrollments = async () => {
            if (!user) return;
            try {
                const myEnrollments = await ApiService.getMyEnrollments();
                setEnrollments(myEnrollments);
            } catch (error: any) {
                toast.error(`Failed to load enrollment status: ${error.message}`);
            } finally {
                setIsLoading(false);
            }
        };
        fetchEnrollments();
    }, [user]);

    // This logic now correctly filters the real data from the state
    const pendingEnrollments = enrollments.filter(e => e.status === 'PENDING_APPROVAL' && !dismissedIds.has(e.id));
    const approvedEnrollments = enrollments.filter(e => e.status === 'APPROVED' && !dismissedIds.has(e.id));
    const rejectedEnrollments = enrollments.filter(e => e.status === 'REJECTED' && !dismissedIds.has(e.id));

    const handleDismiss = (enrollmentId: number) => {
        setDismissedIds(prev => new Set(prev).add(enrollmentId));
        toast.info('Notification dismissed.');
    };

    const handleDropCourse = async (enrollmentId: number) => {
        try {
            // await ApiService.dropCourse(enrollmentId); // This would call the backend
            toast.success('Successfully dropped from course.');
            // Re-fetch enrollments to update the UI
            const myEnrollments = await ApiService.getMyEnrollments();
            setEnrollments(myEnrollments);
        } catch (error: any) {
            toast.error(`Failed to drop course: ${error.message}`);
        }
    };
    
    if (isLoading) {
        return <Card><CardHeader><CardTitle>Loading Status...</CardTitle></CardHeader></Card>;
    }

    if (pendingEnrollments.length === 0 && approvedEnrollments.length === 0 && rejectedEnrollments.length === 0) {
        return null; // Don't render the card if there's nothing to show
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Eye className="h-5 w-5" />
                    Course Registration Status
                </CardTitle>
                <CardDescription className="text-sm">Track your course enrollment requests</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {/* Pending Approvals */}
                    {pendingEnrollments.length > 0 && (
                        <div>
                            <h4 className="font-medium text-orange-700 mb-2 flex items-center gap-2 text-sm sm:text-base">
                                <Clock className="h-4 w-4" />
                                Pending Approval ({pendingEnrollments.length})
                            </h4>
                            <div className="space-y-2">
                                {pendingEnrollments.map((enrollment) => (
                                    <div key={enrollment.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-orange-50 border border-orange-200 rounded-lg space-y-2 sm:space-y-0">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <Badge variant="outline" className="text-xs">{enrollment.course?.courseCode}</Badge>
                                                <span className="font-medium text-sm">{enrollment.course?.title}</span>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Requested: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary" className="text-xs">
                                                <Clock className="h-3 w-3 mr-1" />
                                                Pending
                                            </Badge>
                                            <Button size="sm" variant="outline" onClick={() => handleDismiss(enrollment.id)} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50">
                                                <X className="h-3 w-3 mr-1" />
                                                Dismiss
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Approved Courses */}
                    {approvedEnrollments.length > 0 && (
                        <div>
                            <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2 text-sm sm:text-base">
                                <CheckCircle className="h-4 w-4" />
                                Approved Courses ({approvedEnrollments.length})
                            </h4>
                            <div className="space-y-2">
                                {approvedEnrollments.map((enrollment) => (
                                    <div key={enrollment.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-green-50 border border-green-200 rounded-lg space-y-2 sm:space-y-0">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <Badge variant="outline" className="text-xs">{enrollment.course?.courseCode}</Badge>
                                                <span className="font-medium text-sm">{enrollment.course?.title}</span>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Approved: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="default" className="text-xs bg-green-600">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Approved
                                            </Badge>
                                            <Button size="sm" variant="outline" onClick={() => handleDismiss(enrollment.id)} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50">
                                                <X className="h-3 w-3 mr-1" />
                                                Dismiss
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Rejected Courses */}
                    {rejectedEnrollments.length > 0 && (
                        <div>
                            <h4 className="font-medium text-red-700 mb-2 flex items-center gap-2 text-sm sm:text-base">
                                <XCircle className="h-4 w-4" />
                                Rejected Requests ({rejectedEnrollments.length})
                            </h4>
                            <div className="space-y-2">
                                {rejectedEnrollments.map((enrollment) => (
                                    <div key={enrollment.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-red-50 border border-red-200 rounded-lg space-y-2 sm:space-y-0">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <Badge variant="outline" className="text-xs">{enrollment.course?.courseCode}</Badge>
                                                <span className="font-medium text-sm">{enrollment.course?.title}</span>
                                            </div>
                                            {enrollment.adminComment && (
                                                <p className="text-xs text-red-600 mt-1">
                                                    Reason: {enrollment.adminComment}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="destructive" className="text-xs">
                                                <XCircle className="h-3 w-3 mr-1" />
                                                Rejected
                                            </Badge>
                                            <Button size="sm" variant="outline" onClick={() => handleDismiss(enrollment.id)} className="text-gray-600 hover:text-gray-700 hover:bg-gray-50">
                                                <X className="h-3 w-3 mr-1" />
                                                Dismiss
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};