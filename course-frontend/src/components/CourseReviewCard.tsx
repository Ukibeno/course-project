// File: src/components/CourseReviewCard.tsx

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';
import { Course } from '@/types';
import { ReviewRequestDto } from '@/types/api'; // Import the request DTO
import { ApiService } from '@/services/api.service'; // Import the real API service
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface CourseReviewCardProps {
  course: Course;
  canReview?: boolean;
  isRetake?: boolean;
  // It's a best practice to pass these values in from the parent component
  averageRating?: number;
  reviewsCount?: number;
}

export const CourseReviewCard: React.FC<CourseReviewCardProps> = ({ 
  course, 
  canReview = true, 
  isRetake = false,
  averageRating = 0, // Default to 0 if not provided
  reviewsCount = 0   // Default to 0 if not provided
}) => {
  const { user } = useAuth();
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error('You must be logged in to submit a review.');
      return;
    }
    if (rating === 0) {
      toast.error('Please provide a star rating.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create the data transfer object (DTO) that matches the backend API.
      const reviewData: ReviewRequestDto = {
        rating: rating,
        comment: comment,
      };

      // 2. Call the ApiService to submit the review.
      await ApiService.createReview(course.id, reviewData);
      
      // 3. Handle success.
      toast.success('Review submitted successfully!');
      setShowReviewDialog(false);
      setRating(0);
      setComment('');
      // You might want to trigger a re-fetch of reviews in the parent component here.

    } catch (error: any) {
      // 4. Handle errors from the API.
      toast.error(error.message || 'Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (currentRating: number, interactive: boolean = false) => {
    return Array.from({ length: 5 }, (_, index) => {
      const starIndex = index + 1;
      const isFilled = interactive 
        ? (hoveredRating > 0 ? starIndex <= hoveredRating : starIndex <= rating) 
        : starIndex <= currentRating;

      return (
        <Star
          key={starIndex}
          className={`h-4 w-4 cursor-pointer ${isFilled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
          onClick={interactive ? () => setRating(starIndex) : undefined}
          onMouseEnter={interactive ? () => setHoveredRating(starIndex) : undefined}
          onMouseLeave={interactive ? () => setHoveredRating(0) : undefined}
        />
      );
    });
  };

  return (
    <>
      <Card className="border-gray-200 h-full">
        <CardContent className="pt-4 h-full flex flex-col">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="outline" className="text-xs">{course.courseCode}</Badge>
            <Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'} className="text-xs">
              {course.courseType}
            </Badge>
            {isRetake && (
              <Badge variant="destructive" className="text-xs">
                Retake
              </Badge>
            )}
          </div>
          <h4 className="font-medium mb-1 text-sm">{course.title}</h4>
          <p className="text-xs text-gray-600 mb-2 flex-grow">{course.description}</p>
          <div className="mt-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {renderStars(averageRating)}
                </div>
                <span className="text-xs text-gray-500">
                  ({reviewsCount})
                </span>
              </div>
              <span className="text-xs text-gray-500">{course.creditUnit} credits</span>
            </div>
            {canReview && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setShowReviewDialog(true)}
                className="w-full text-xs"
              >
                Review
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review {course.courseCode}</DialogTitle>
            <DialogDescription>Share your experience with this course</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              <div className="flex gap-1">
                {renderStars(rating, true)}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comment (Optional)</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this course..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitReview} disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};