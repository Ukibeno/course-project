import React, { useState, useEffect } from 'react';
import { ApiService } from '@/services/api.service';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Edit, Trash2, Plus, Search, BookOpen } from 'lucide-react';
import { ConfirmationDialog } from '@/components/ConfirmationDialog';
import { EditCourseDialog } from '@/components/EditCourseDialog';
import { Course } from '@/types';
import { CourseDto } from '@/types/api';import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';

const AdminCourses: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [levelFilter, setLevelFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [semesterFilter, setSemesterFilter] = useState('all');
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showAddSuccessDialog, setShowAddSuccessDialog] = useState(false);
    
    // State now correctly uses a number for academicLevel
    const [formData, setFormData] = useState({
        courseCode: '',
        title: '',
        description: '',
        creditUnit: 3,
        department: 'Computer Science',
        academicLevel: 100,
        courseType: 'CORE',
        semester: 'FIRST',
        prerequisiteIds: '',
    });

    const fetchAllCourses = async () => {
        setIsLoading(true);
        try {
            const response: Course[] = await ApiService.getAllCourses();
            setCourses(response);
        } catch (error) {
            toast.error('Failed to fetch courses.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role !== 'ADMIN') {
            navigate('/admin/login');
        } else {
            fetchAllCourses();
        }
    }, [user, navigate]);

    // Handler for standard text inputs
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'creditUnit' ? parseInt(value, 10) || 0 : value
        }));
    };

    const handleSelectChange = (name: keyof typeof formData, value: string | number) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const courseData: CourseDto = {
            ...formData,
            prerequisiteIds: formData.prerequisiteIds.trim() === '' ? [] : formData.prerequisiteIds.split(',').map(id => parseInt(id.trim(), 10)),
            // Add type assertions here
            semester: formData.semester as 'FIRST' | 'SECOND',
            courseType: formData.courseType as 'CORE' | 'ELECTIVE',
        };

        await ApiService.createCourse(courseData);
        
        setShowAddSuccessDialog(true);
        setFormData({
            courseCode: '', title: '', description: '', creditUnit: 3,
            department: 'Computer Science', academicLevel: 100, courseType: 'CORE',
            semester: 'FIRST', prerequisiteIds: ''
        });
        await fetchAllCourses();
    } catch (error) {
        toast.error('Failed to add course. Please try again.');
    }
};

    const handleEdit = (course: Course) => {
        setEditingCourse(course);
        setShowEditDialog(true);
    };

       const handleSaveEdit = async (updatedCourse: Course) => {
        try {
        const courseData: CourseDto = {
            courseCode: updatedCourse.courseCode,
            title: updatedCourse.title,
            description: updatedCourse.description,
            creditUnit: updatedCourse.creditUnit,
            department: updatedCourse.department,
            academicLevel: updatedCourse.academicLevel,
            semester: updatedCourse.semester,
            courseType: updatedCourse.courseType,
            prerequisiteIds: updatedCourse.prerequisites.map(p => p.id),
        };
            await ApiService.updateCourse(updatedCourse.id, courseData);
            
            toast.success('Course updated successfully!');
            setCourses(prevCourses => 
                prevCourses.map(c => c.id === updatedCourse.id ? updatedCourse : c)
            );
            setEditingCourse(null);
            setShowEditDialog(false);
            await fetchAllCourses();
        } catch (error: any) {
            toast.error(`Failed to update course: ${error.message || 'Please try again.'}`);
        }
    };

    const handleDeleteClick = (course: Course) => {
        setDeletingCourse(course);
        setShowDeleteDialog(true);
    };

    const handleConfirmDelete = async () => {
        if (deletingCourse) {
            try {
                await ApiService.deleteCourse(deletingCourse.id);
                toast.success('Course deleted successfully!');
                 setCourses(prevCourses => prevCourses.filter(c => c.id !== deletingCourse.id));
                setDeletingCourse(null);
                setShowDeleteDialog(false);
                await fetchAllCourses();
            } catch (error) {
                toast.error('Failed to delete course. Please try again.');
            }
        }
    };

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              course.courseCode.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesLevel = levelFilter === 'all' || course.academicLevel === parseInt(levelFilter, 10);
        const matchesType = typeFilter === 'all' || course.courseType === typeFilter;
        const matchesSemester = semesterFilter === 'all' || course.semester === semesterFilter;
        return matchesSearch && matchesLevel && matchesType && matchesSemester;
    });

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="container mx-auto p-4 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Course Management</h1>
                    <p className="text-gray-600">Manage courses and view all platform courses</p>
                </div>
                <Badge variant="secondary" className="text-sm">{courses.length} Total Courses</Badge>
            </div>

            <Tabs defaultValue="courses" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="courses">All Courses</TabsTrigger>
                    <TabsTrigger value="add">Add New Course</TabsTrigger>
                </TabsList>

                <TabsContent value="courses" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Search className="h-5 w-5" /> Search & Filter</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                                <Input
                                    placeholder="Search courses by title or code..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="sm:col-span-2"
                                />
                                <Select value={levelFilter} onValueChange={setLevelFilter}>
                                    <SelectTrigger><SelectValue placeholder="Filter by level" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Levels</SelectItem>
                                        <SelectItem value="100">100 Level</SelectItem>
                                        <SelectItem value="200">200 Level</SelectItem>
                                        <SelectItem value="300">300 Level</SelectItem>
                                        <SelectItem value="400">400 Level</SelectItem>
                                        <SelectItem value="500">500 Level</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                                    <SelectTrigger><SelectValue placeholder="Filter by semester" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Semesters</SelectItem>
                                        <SelectItem value="FIRST">First Semester</SelectItem>
                                        <SelectItem value="SECOND">Second Semester</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                        {filteredCourses.map((course) => (
                            <Card key={course.id} className="hover:shadow-md transition-shadow flex flex-col">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="flex-1 min-w-0">
                                            <Badge variant="outline" className="mb-2">{course.academicLevel}L - {course.semester}</Badge>
                                            <CardTitle className="text-lg break-words">{course.courseCode}</CardTitle>
                                        </div>
                                        <div className="flex gap-1 flex-shrink-0">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(course)}><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700" onClick={() => handleDeleteClick(course)}><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-0 flex-grow flex flex-col">
                                    <h3 className="font-semibold mb-2 break-words">{course.title}</h3>
                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2 break-words flex-grow">{course.description}</p>
                                    <div className="space-y-2 text-sm mt-auto">
                                        <div className="flex justify-between"><span className="text-gray-500">Credits:</span><span className="font-medium">{course.creditUnit}</span></div>
                                        <div className="flex justify-between"><span className="text-gray-500">Type:</span><Badge variant={course.courseType === 'CORE' ? 'default' : 'secondary'} className="text-xs">{course.courseType}</Badge></div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {filteredCourses.length === 0 && (
                        <Card><CardContent className="text-center py-12"><BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-medium">No courses found</h3><p className="text-gray-500">Try adjusting your search criteria.</p></CardContent></Card>
                    )}
                </TabsContent>

                <TabsContent value="add">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-5 w-5" /> Add New Course</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div><Label htmlFor="courseCode">Course Code</Label><Input id="courseCode" name="courseCode" value={formData.courseCode} onChange={handleInputChange} required /></div>
                                    <div><Label htmlFor="title">Course Title</Label><Input id="title" name="title" value={formData.title} onChange={handleInputChange} required /></div>
                                </div>
                                <div><Label htmlFor="description">Course Description</Label><Input id="description" name="description" value={formData.description} onChange={handleInputChange} required /></div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div><Label htmlFor="creditUnit">Credits</Label><Input type="number" id="creditUnit" name="creditUnit" value={formData.creditUnit} onChange={handleInputChange} required /></div>
                                    <div>
                                        <Label htmlFor="academicLevel">Level</Label>
                                        <Select name="academicLevel" onValueChange={(value) => handleSelectChange('academicLevel', parseInt(value, 10))} value={formData.academicLevel.toString()}>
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
                                    <div>
                                        <Label htmlFor="courseType">Course Type</Label>
                                        <Select name="courseType" onValueChange={(value) => handleSelectChange('courseType', value)} value={formData.courseType}>
                                            <SelectTrigger><SelectValue placeholder="Select course type" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="CORE">Core</SelectItem>
                                                <SelectItem value="ELECTIVE">Elective</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="semester">Semester</Label>
                                        <Select name="semester" onValueChange={(value) => handleSelectChange('semester', value)} value={formData.semester}>
                                            <SelectTrigger><SelectValue placeholder="Select semester" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="FIRST">First Semester</SelectItem>
                                                <SelectItem value="SECOND">Second Semester</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div><Label htmlFor="department">Department</Label><Input id="department" name="department" value={formData.department} onChange={handleInputChange} required /></div>
                                </div>
                                <div><Label htmlFor="prerequisiteIds">Prerequisites (comma-separated IDs)</Label><Input id="prerequisiteIds" name="prerequisiteIds" value={formData.prerequisiteIds} onChange={handleInputChange} placeholder="e.g., 1, 2" /></div>
                                <Button type="submit" className="w-full sm:w-auto"><Plus className="h-4 w-4 mr-2" /> Add Course</Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <EditCourseDialog open={showEditDialog} onOpenChange={setShowEditDialog} course={editingCourse} onSave={handleSaveEdit} allCourses={courses} />
            <ConfirmationDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog} title="Delete Course" description={`Are you sure you want to delete "${deletingCourse?.courseCode}"? This action cannot be undone.`} onConfirm={handleConfirmDelete} confirmText="Delete" variant="destructive" />
            <ConfirmationDialog open={showAddSuccessDialog} 
            onOpenChange={setShowAddSuccessDialog}
             title="Course Added" 
             description="The new course has been successfully added." onConfirm={() => setShowAddSuccessDialog(false)} 
             confirmText="OK" />
        </div>
    );
};

export default AdminCourses;