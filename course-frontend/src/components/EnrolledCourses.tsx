import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Course, Enrollment, FailedCourse } from '@/types';

interface EnrolledCoursesProps {
  enrolledCourses: Course[];
  approvedEnrollments: Enrollment[];
  failedCourses: FailedCourse[];
  hasPayment: boolean;
}

export const EnrolledCourses: React.FC<EnrolledCoursesProps> = ({
  enrolledCourses,
  approvedEnrollments,
  failedCourses,
  hasPayment,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Approved Courses</CardTitle>
        <CardDescription className="text-sm">
          Your confirmed courses for this semester
        </CardDescription>
      </CardHeader>
      <CardContent>
        {enrolledCourses.length > 0 ? (
          <div className="space-y-3">
            {enrolledCourses.map((course) => {
              const enrollment = approvedEnrollments.find(e => e.course.id === course.id);
              const isFailedRetake = failedCourses.some(fc => fc.courseCode === course.courseCode);
              return (
                <div key={course.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4 className="font-medium">{course.courseCode}</h4>
                      <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'}>
                        {course.courseType}
                      </Badge>
                      {isFailedRetake && (
                        <Badge variant="destructive">
                          Retake Required
                        </Badge>
                      )}
                      {enrollment?.grade && (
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
};