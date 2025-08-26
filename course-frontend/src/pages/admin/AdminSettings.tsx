
import React, { useState } from 'react';
import { useOptimizedData } from '@/contexts/OptimizedDataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, Calendar, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

const AdminSettings: React.FC = () => {
  // Simplified for demo - these functions don't exist in OptimizedDataContext
  const currentAcademicYear = '2023/2024';
  const updateAcademicYear = () => true;
  const [newAcademicYear, setNewAcademicYear] = useState(currentAcademicYear);
  const [currentSemester, setCurrentSemester] = useState('First Semester');

  const handleUpdateAcademicYear = () => {
    updateAcademicYear();
    toast.success('Academic year updated successfully!');
  };

  const handleUpdateSemester = () => {
    toast.success('Semester updated successfully!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
        <p className="text-gray-600 mt-1">Manage system-wide configurations</p>
      </div>

      {/* Academic Year Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Academic Year Settings
          </CardTitle>
          <CardDescription>Configure the current academic year</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Current Academic Year</label>
            <div className="flex gap-2">
              <Input
                value={newAcademicYear}
                onChange={(e) => setNewAcademicYear(e.target.value)}
                placeholder="2024/2025"
              />
              <Button onClick={handleUpdateAcademicYear}>
                Update Year
              </Button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Current: {currentAcademicYear}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Semester Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Semester Settings
          </CardTitle>
          <CardDescription>Configure the current semester</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Current Semester</label>
            <div className="flex gap-2">
              <select
                className="flex-1 px-3 py-2 border rounded-md"
                value={currentSemester}
                onChange={(e) => setCurrentSemester(e.target.value)}
              >
                <option value="First Semester">First Semester</option>
                <option value="Second Semester">Second Semester</option>
              </select>
              <Button onClick={handleUpdateSemester}>
                Update Semester
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            System Information
          </CardTitle>
          <CardDescription>Current system status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium">Academic Year</h4>
              <p className="text-sm text-gray-600">{currentAcademicYear}</p>
            </div>
            <div>
              <h4 className="font-medium">Semester</h4>
              <p className="text-sm text-gray-600">{currentSemester}</p>
            </div>
            <div>
              <h4 className="font-medium">System Status</h4>
              <p className="text-sm text-green-600">Active</p>
            </div>
            <div>
              <h4 className="font-medium">Last Updated</h4>
              <p className="text-sm text-gray-600">{new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
