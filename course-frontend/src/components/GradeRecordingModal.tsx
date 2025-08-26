// File: src/components/GradeRecordingModal.tsx

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { UserProfile, Course } from '@/types';
import { ApiService } from '@/services/api.service';
import { GradeRequestDto } from '@/types/api';

interface GradeRecordingModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: UserProfile;
    course: Course;
    enrollmentId: number;
    // CORRECTED: The function now expects only the grade.
    onGradeRecorded: (grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F') => Promise<void>; 
}

export const GradeRecordingModal: React.FC<GradeRecordingModalProps> = ({
    isOpen,
    onClose,
    student,
    course,
    enrollmentId,
    onGradeRecorded
}) => {
    const [selectedGrade, setSelectedGrade] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    const availableGrades = ['A', 'B', 'C', 'D', 'E', 'F'];

    const handleSubmit = async () => {
        if (!selectedGrade) {
            toast.error('Please select a grade to record.');
            return;
        }

        setIsLoading(true);
        try {
            const gradeData: GradeRequestDto = {
                grade: selectedGrade as 'A' | 'B' | 'C' | 'D' | 'E' | 'F',
            };
            
            // FIXED: The API call is now made here, inside the modal
            await ApiService.assignGrade(enrollmentId, gradeData);
            
            toast.success(`Grade '${selectedGrade}' recorded for ${student.firstName} ${student.lastName}.`);
            onGradeRecorded(gradeData.grade); // Notify the parent component with the recorded grade.
            onClose();

        } catch (error: any) {
            toast.error(error.message || 'Failed to record grade.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Record Grade</DialogTitle>
                    <DialogDescription>
                        Record a grade for {student.firstName} {student.lastName} in {course.courseCode} - {course.title}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="grade">Grade</Label>
                        <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select grade" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableGrades.map((grade) => (
                                    <SelectItem key={grade} value={grade}>
                                        {grade} {grade === 'F' && '(Fail - Will require retake)'}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isLoading}>
                        {isLoading ? 'Recording...' : 'Record Grade'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};