import React, { memo } from 'react';
import { Course } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, BookOpen, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

interface CourseCardProps {
    course: Course;
    enrollmentStatus?: 'none' | 'pending' | 'approved' | 'rejected' | 'dropped' | 'completed';
    onRequestEnrollment?: (courseId: number) => void;
    onDrop?: (courseId: number) => void;
    showActions?: boolean;
    canEnroll?: boolean;
    isLoading?: boolean;
    rejectedReason?: string;
    isRetake?: boolean;
    grade?: string;
}

export const CourseCard: React.FC<CourseCardProps> = memo(({
    course,
    enrollmentStatus = 'none',
    onRequestEnrollment,
    onDrop,
    showActions = true,
    canEnroll = false,
    isLoading = false,
    rejectedReason,
    isRetake = false,
    grade
}) => {
    const getStatusBadge = () => {
        switch (enrollmentStatus) {
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
            case 'approved':
                return <Badge variant="default" className="bg-green-100 text-green-800">Enrolled</Badge>;
            case 'rejected':
                return <Badge variant="destructive">Rejected</Badge>;
            case 'completed':
                return <Badge variant="default" className="bg-blue-100 text-blue-800">Completed</Badge>;
            default:
                return null;
        }
    };

    const getButtonContent = () => {
        if (isLoading) {
            return { 
                text: "Enrolling...", 
                disabled: true, 
                variant: "secondary" as const,
                icon: <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            };
        }

        if (!canEnroll && enrollmentStatus === 'none') {
            return { 
                text: "Payment Required", 
                disabled: true, 
                variant: "secondary" as const,
                icon: <AlertTriangle className="mr-2 h-4 w-4" />
            };
        }
        
        switch (enrollmentStatus) {
            case 'pending':
                return { 
                    text: "Pending Approval", 
                    disabled: true, 
                    variant: "secondary" as const,
                    icon: <Clock className="mr-2 h-4 w-4" />
                };
            case 'approved':
                return { 
                    text: "Drop Course", 
                    disabled: false, 
                    variant: "destructive" as const,
                    icon: null
                };
            case 'rejected':
                return { 
                    text: "Request Again", 
                    disabled: false, 
                    variant: "default" as const,
                    icon: null
                };
            case 'completed':
                return { 
                    text: grade ? `Grade: ${grade}` : "Completed", 
                    disabled: true, 
                    variant: "secondary" as const,
                    icon: <CheckCircle className="mr-2 h-4 w-4" />
                };
            default:
                return { 
                    text: "Request Enrollment", 
                    disabled: false, 
                    variant: "default" as const,
                    icon: null
                };
        }
    };

    const buttonContent = getButtonContent();
    const statusBadge = getStatusBadge();

    // Determine card border and background based on status
    const getCardClassName = () => {
        const baseClass = "h-full transition-all duration-200";
        switch (enrollmentStatus) {
            case 'pending':
                return `${baseClass} border-yellow-200 bg-yellow-50/30`;
            case 'approved':
                return `${baseClass} border-green-200 bg-green-50/30`;
            case 'rejected':
                return `${baseClass} border-red-200 bg-red-50/30`;
            case 'completed':
                return `${baseClass} border-blue-200 bg-blue-50/30`;
            default:
                return `${baseClass} hover:shadow-md hover:border-blue-300`;
        }
    };

    return (
        <Card className={getCardClassName()}>
            <CardHeader>
                <div className="flex flex-col space-y-3 sm:flex-row sm:justify-between sm:items-start sm:space-y-0">
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <CardTitle className="text-lg">{course.courseCode}</CardTitle>
                            
                            {statusBadge}
                            
                            <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'}>
                                {course.courseType}
                            </Badge>
                            
                            {isRetake && (
                                <Badge variant="destructive" className="text-xs animate-pulse">
                                    Retake Required
                                </Badge>
                            )}
                        </div>
                        <CardDescription className="text-base font-medium text-gray-900 mt-1 break-words">
                            {course.title}
                        </CardDescription>
                    </div>
                    <div className="flex sm:flex-col items-start sm:items-end space-x-2 sm:space-x-0 sm:space-y-1">
                        <Badge variant="outline" className="whitespace-nowrap">{course.creditUnit} Credits</Badge>
                    </div>
                </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
                <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>
                
                <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2 text-gray-600">
                        <Users className="h-4 w-4 flex-shrink-0" />
                        <span className="break-words">{course.department} • {course.academicLevel}L</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <BookOpen className="h-4 w-4 flex-shrink-0" />
                        <span className="break-words">{course.semester} Semester</span>
                    </div>
                </div>

                {/* Prerequisites Warning */}
                {course.prerequisites && course.prerequisites.length > 0 && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-md">
                        <div className="flex items-start space-x-2">
                            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="text-sm font-medium text-amber-800">Prerequisites: </span>
                                <span className="text-sm text-amber-700">{course.prerequisites.join(', ')}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Rejection Reason */}
                {enrollmentStatus === 'rejected' && rejectedReason && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                        <div className="flex items-start space-x-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <span className="text-sm font-medium text-red-800">Rejection Reason: </span>
                                <span className="text-sm text-red-700">{rejectedReason}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Retake Notice */}
                {isRetake && (
                    <div className="p-2 bg-orange-50 border border-orange-200 rounded-md">
                        <div className="flex items-center space-x-2">
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                            <span className="text-sm font-medium text-orange-800">
                                This is a retake course due to previous failure
                            </span>
                        </div>
                    </div>
                )}

                {/* Action Button */}
                {showActions && (
                    <div className="pt-4">
                        <Button
                            className="w-full"
                            variant={buttonContent.variant}
                            disabled={buttonContent.disabled}
                            onClick={() => {
                                if (enrollmentStatus === 'approved' && onDrop) {
                                    onDrop(course.id);
                                } else if (onRequestEnrollment) {
                                    onRequestEnrollment(course.id);
                                }
                            }}
                        >
                            {buttonContent.icon}
                            {buttonContent.text}
                        </Button>
                        
                        {/* Additional info for disabled states */}
                        {!canEnroll && enrollmentStatus === 'none' && (
                            <p className="text-xs text-gray-500 text-center mt-2">
                                Complete payment to enable enrollment
                            </p>
                        )}
                        
                        {enrollmentStatus === 'pending' && (
                            <p className="text-xs text-yellow-600 text-center mt-2">
                                Your enrollment is awaiting admin approval
                            </p>
                        )}
                    </div>
                )}

                {/* Course Stats */}
                <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>Level {course.academicLevel}</span>
                        <span>{course.creditUnit} Credit{course.creditUnit !== 1 ? 's' : ''}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
});

CourseCard.displayName = 'CourseCard';