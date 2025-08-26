import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserProfile } from '@/types';
import { Loader2 } from 'lucide-react'; // Import the spinner icon

interface PaymentSectionProps {
  studentProfile: UserProfile;
  levelFee: number;
  onPayment: () => void;
  isProcessing: boolean; 
}

export const PaymentSection: React.FC<PaymentSectionProps> = ({ 
  studentProfile, 
  levelFee, 
  onPayment, 
  isProcessing // Destructure the isProcessing prop
}) => {
  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="text-orange-800 text-lg">Payment Required</CardTitle>
        <CardDescription className="text-orange-700 text-sm">
          You must pay your {studentProfile.academicLevel} level fee before registering for courses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center p-4 border rounded-lg bg-white space-y-3 lg:space-y-0">
          <div>
            <h4 className="font-medium">{studentProfile.academicLevel} Level Fee</h4>
            <p className="text-sm text-gray-600 capitalize">
              {studentProfile.currentAcademicYear} - {studentProfile.semester?.toLowerCase()} Semester
            </p>
            <p className="text-lg font-semibold text-green-600">
              ₦{(levelFee / 100).toLocaleString()} {/* Assuming fee is in kobo */}
            </p>
          </div>
          
          {/* --- THIS IS THE FIX --- */}
          <Button 
            onClick={onPayment} 
            className="bg-green-600 hover:bg-green-700 w-full lg:w-auto"
            disabled={isProcessing} // Disable the button while processing
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Pay Now'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};