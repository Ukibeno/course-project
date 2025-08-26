import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { UserRegistrationDto } from '@/types/api';

const Signup: React.FC = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        matriculationNumber: '',
        academicLevel: undefined as number | undefined, // State now holds a number
        semester: '',
        currentAcademicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { signup } = useAuth();

    const handleChange = (name: string, value: string| number) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            setIsLoading(false);
            return;
        }
        if (formData.password.length < 8) {
            toast.error('Password must be at least 8 characters long');
            setIsLoading(false);
            return;
        }

        if (!formData.academicLevel) {
            toast.error('Please select an academic level');
            setIsLoading(false);
            return;
        }

        try {
            const registrationData: UserRegistrationDto = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                username: formData.email, // CORRECTED: You can use email as a username
                email: formData.email,
                matriculationNumber: formData.matriculationNumber,
                password: formData.password,
                academicLevel: formData.academicLevel, // This is now a number
                semester: formData.semester.toUpperCase() as 'FIRST' | 'SECOND',
                currentAcademicYear: formData.currentAcademicYear
            };

            await signup(registrationData);
            
            toast.success('Registration successful!, You can now login', {
                action: {
                    label: 'Login',
                    onClick: () => navigate('/login'),
                },
            });
            navigate('/login');

        } catch (error: any) {
            toast.error(error.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md sm:max-w-lg">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <BookOpen className="h-12 w-12 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Create Your Account</h1>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Student Registration</CardTitle>
                        <CardDescription>Fill out the form to get started.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" name="firstName" type="text" placeholder="John" value={formData.firstName} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" name="lastName" type="text" placeholder="Doe" value={formData.lastName} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" name="email" type="email" placeholder="john.doe@student.edu" value={formData.email} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="matriculationNumber">Matriculation Number</Label>
                                <Input id="matriculationNumber" name="matriculationNumber" type="text" placeholder="CSC/2021/001" value={formData.matriculationNumber} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="academicLevel">Level</Label>
                                    <Select name="academicLevel" onValueChange={(value) => handleChange('academicLevel', parseInt(value, 10))} required>
                                        <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="100">100 Level</SelectItem>
                                            <SelectItem value="200">200 Level</SelectItem>
                                            <SelectItem value="300">300 Level</SelectItem>
                                            <SelectItem value="400">400 Level</SelectItem>
                                            <SelectItem value="500">500 Level</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="semester">Semester</Label>
                                    <Select name="semester" onValueChange={(value) => handleChange('semester', value)} required>
                                        <SelectTrigger><SelectValue placeholder="Select semester" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="FIRST">First Semester</SelectItem>
                                            <SelectItem value="SECOND">Second Semester</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" name="password" type="password" placeholder="Minimum 8 characters" value={formData.password} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Confirm your password" value={formData.confirmPassword} onChange={(e) => handleChange(e.target.name, e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Creating Account...' : 'Create Account'}
                            </Button>
                        </form>
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-600">
                                Already have an account?{' '}
                                <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                                    Sign in here
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Signup;