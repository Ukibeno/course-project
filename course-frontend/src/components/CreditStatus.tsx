import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, AlertTriangle } from 'lucide-react';
import { UserProfile } from '@/types';

interface CreditStatusProps {
  studentProfile: UserProfile;
  currentCredits: number;
  creditLimit: number;
  remainingCredits: number;
}

export const CreditStatus: React.FC<CreditStatusProps> = ({ studentProfile, currentCredits, creditLimit, remainingCredits }) => {
  const isNearLimit = remainingCredits <= 3;

  return (
    <Card className={`border-2 ${isNearLimit ? 'border-orange-300 bg-orange-50' : 'border-blue-300 bg-blue-50'}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isNearLimit ? 'text-orange-800' : 'text-blue-800'}`}>
          {isNearLimit ? <AlertTriangle className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
          Credit Unit Status - {studentProfile.semester} Semester
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <p className="font-semibold text-lg">{currentCredits}</p>
            <p className="text-gray-600">Registered Credits</p>
          </div>
          <div className="text-center">
            <p className="font-semibold text-lg">{creditLimit}</p>
            <p className="text-gray-600">Maximum Limit</p>
          </div>
          <div className="text-center">
            <p className={`font-semibold text-lg ${isNearLimit ? 'text-orange-600' : 'text-green-600'}`}>
              {remainingCredits}
            </p>
            <p className="text-gray-600">Credits Remaining</p>
          </div>
          <div className="text-center">
            <Badge variant={isNearLimit ? 'destructive' : 'default'}>
              {isNearLimit ? 'Near Limit' : 'Available'}
            </Badge>
          </div>
        </div>
        {isNearLimit && (
          <p className="text-orange-700 text-sm mt-3 text-center">
            ⚠️ You are approaching your credit limit. Choose courses carefully!
          </p>
        )}
      </CardContent>
    </Card>
  );
};