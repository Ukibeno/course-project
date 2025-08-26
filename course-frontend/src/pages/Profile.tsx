import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ApiService } from '@/services/api.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Mail, Shield, Edit } from 'lucide-react';
import { UserProfile, Payment } from '@/types';
import { UpdateUserProfileRequest } from '@/types/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ChangePasswordForm from '@/components/ChangePasswordForm';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const Profile: React.FC = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    
    // Use the specific request type for the edit state with valid initial values
    const [editData, setEditData] = useState<UpdateUserProfileRequest>({
        academicLevel: 100,
        semester: 'FIRST',
        currentAcademicYear: ''
    });

    const fetchProfileData = async () => {
        if (!user) return;
        try {
            const [profileResponse, userPayments] = await Promise.all([
                ApiService.getCurrentUserProfile(),
                ApiService.getMyPaymentHistory(),
            ]);
            
            // Handle both direct and wrapped { userProfile: ... } API responses
          if (profileResponse && 'userProfile' in profileResponse) {
            setProfile(profileResponse.userProfile);
        } else {
            setProfile(profileResponse.userProfile);
        }      
           setPayments(userPayments);
        } catch (error: any) {
            toast.error(`Failed to load profile data: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchProfileData();
        }
    }, [user]);

    if (isLoading || !profile) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    const isAdmin = user?.role === 'ADMIN';
    const hasCurrentPayment = payments.some(p => 
        p.academicLevel === profile.academicLevel && 
        p.semester === profile.semester && 
        p.status === 'COMPLETED'
    );

    const handleEditProfile = () => {
        // Initialize editData with current profile values, providing fallbacks
        setEditData({
            academicLevel: profile.academicLevel || 100,
            semester: profile.semester || 'FIRST',
            currentAcademicYear: profile.currentAcademicYear || ''
        });
        setIsEditing(true);
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        
        try {
            // The 'editData' object now perfectly matches the API's expected type
            await ApiService.updateUserProfile(user.userId, editData);
            toast.success('Profile updated successfully!');
            setIsEditing(false);
            fetchProfileData(); // Refresh data to show changes
        } catch (error: any) {
            toast.error(`Failed to update profile: ${error.message || 'Unknown error'}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Profile</h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">
                        {isAdmin ? 'Admin account information' : 'Manage your account information and preferences'}
                    </p>
                </div>

                <Card className="w-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                            {isAdmin ? <Shield className="h-5 w-5 text-blue-600" /> : <User className="h-5 w-5" />}
                            Personal Information
                        </CardTitle>
                        <CardDescription className="text-sm">
                            {isAdmin ? 'Your administrator account details' : 'Your basic account details'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-6">
                            <div className="relative flex-shrink-0">
                                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-200 rounded-full flex items-center justify-center">
                                    <User className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400" />
                                </div>
                            </div>
                            
                            <div className="flex-1 space-y-4 w-full">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700">Full Name</label>
                                        <p className="text-lg font-medium break-words">{profile.firstName} {profile.lastName}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700">Email</label>
                                        <div className="flex items-center space-x-2">
                                            <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                            <p className="text-lg break-all">{profile.email}</p>
                                        </div>
                                    </div>
                                    {!isAdmin && (
                                        <>
                                            <div>
                                                <label className="text-sm font-medium text-gray-700">Matriculation Number</label>
                                                <p className="text-lg font-medium">{profile.matriculationNumber}</p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-700">Academic Level</label>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Badge variant="default">{profile.academicLevel}L</Badge>
                                                    {!hasCurrentPayment && <Badge variant="destructive" className="text-xs">Payment Required</Badge>}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-700">Current Semester</label>
                                                <p className="text-lg capitalize">{profile.semester?.toLowerCase()}</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Account Actions</CardTitle>
                        <CardDescription className="text-sm">Manage your account settings</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                            {!isAdmin && (
                                <Button onClick={handleEditProfile} className="w-full sm:w-auto">
                                    <Edit className="h-4 w-4 mr-2" /> Update Level & Semester
                                </Button>
                            )}
                            <Button variant="outline" onClick={() => setShowPasswordForm(true)} className="w-full sm:w-auto">
                                Change Password
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Dialog open={showPasswordForm} onOpenChange={setShowPasswordForm}>
                    <DialogContent className="max-w-md mx-auto">
                        <DialogHeader>
                            <DialogTitle>Change Password</DialogTitle>
                            <DialogDescription>Enter your current password and choose a new one</DialogDescription>
                        </DialogHeader>
                        <ChangePasswordForm />
                    </DialogContent>
                </Dialog>

                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                    <DialogContent className="max-w-lg mx-auto">
                        <DialogHeader>
                            <DialogTitle>Update Academic Information</DialogTitle>
                            <DialogDescription className="text-sm">Update your academic level and semester.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Academic Level</label>
                                <Select 
                                    value={editData.academicLevel.toString()}
                                    onValueChange={(value: string) => 
                                        setEditData(prev => ({...prev, academicLevel: parseInt(value, 10)}))
                                    }
                                >
                                    <SelectTrigger className="w-full"><SelectValue placeholder="Select level" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="100">100L</SelectItem>
                                        <SelectItem value="200">200L</SelectItem>
                                        <SelectItem value="300">300L</SelectItem>
                                        <SelectItem value="400">400L</SelectItem>
                                        <SelectItem value="500">500L</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Current Semester</label>
                                <Select 
                                    value={editData.semester}
                                    onValueChange={(value: 'FIRST' | 'SECOND') => 
                                        setEditData(prev => ({...prev, semester: value}))
                                    }
                                >
                                    <SelectTrigger className="w-full"><SelectValue placeholder="Select semester" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="FIRST">First Semester</SelectItem>
                                        <SelectItem value="SECOND">Second Semester</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2 pt-4">
                                <Button onClick={handleSaveProfile} className="w-full sm:w-auto">Save Changes</Button>
                                <Button variant="outline" onClick={() => setIsEditing(false)} className="w-full sm:w-auto">Cancel</Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};

export default Profile;