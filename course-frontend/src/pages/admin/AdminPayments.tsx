import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ApiService } from '@/services/api.service';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, CreditCard, User } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserProfile, Payment } from '@/types';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { DashboardSkeleton } from '@/components/ui/loading-skeleton';

const AdminPayments: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [payments, setPayments] = useState<Payment[]>([]);
    const [students, setStudents] = useState<UserProfile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [levelFilter, setLevelFilter] = useState('all');
    const [semesterFilter, setSemesterFilter] = useState('all');

    const fetchAllData = async () => {
        setIsLoading(true);
        try {
            const [paymentsResponse, studentsResponse] = await Promise.all([
                ApiService.getAllPayments(),
                ApiService.getAllStudents(),
            ]);

            setPayments(paymentsResponse);
            setStudents(studentsResponse);
        } catch (error: any) {
            toast.error(`Failed to load payment data: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') {
            navigate('/login');
        } else {
            fetchAllData();
        }
    }, [user, navigate]);

    const studentMap = useMemo(() => {
        if (!Array.isArray(students)) return {};
        return students.reduce((acc, student) => {
            acc[student.userId] = student;
            return acc;
        }, {} as Record<number, UserProfile>);
    }, [students]);

    const filteredPayments = useMemo(() => {
        return payments.filter(payment => {
            const student = studentMap[payment.user.userId];
            const matchesSearch = !searchTerm ||
                                  student?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  student?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  student?.matriculationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  payment.paymentId.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesLevel = levelFilter === 'all' || payment.academicLevel === levelFilter;
            const matchesSemester = semesterFilter === 'all' || payment.semester === semesterFilter;
            
            return matchesSearch && matchesLevel && matchesSemester;
        });
    }, [payments, studentMap, searchTerm, levelFilter, semesterFilter]);

    const totalPaid = payments.filter(p => p.status === 'COMPLETED').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = payments.filter(p => p.status === 'PENDING').length;

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Payment Management</h1>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">View and manage student payments</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₦{(totalPaid / 100).toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            {payments.filter(p => p.status === 'COMPLETED').length} completed payments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPending}</div>
                        <p className="text-xs text-muted-foreground">
                            Students with pending payments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">This Month</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {payments.filter(p => p.paidAt && new Date(p.paidAt).getMonth() === new Date().getMonth()).length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Payments this month
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Search and Filter Payments</CardTitle>
                    <CardDescription>Search by student name, matric number, or payment ID and filter by level and semester</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                        <Input
                            placeholder="Search payments..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 min-w-0"
                        />
                        <div className="flex flex-col sm:flex-row gap-2">
                            <Select value={levelFilter} onValueChange={setLevelFilter}>
                                <SelectTrigger className="w-full sm:w-[120px]">
                                    <SelectValue placeholder="Level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Levels</SelectItem>
                                    <SelectItem value="L100">100L</SelectItem>
                                    <SelectItem value="L200">200L</SelectItem>
                                    <SelectItem value="L300">300L</SelectItem>
                                    <SelectItem value="L400">400L</SelectItem>
                                    <SelectItem value="L500">500L</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                                <SelectTrigger className="w-full sm:w-[160px]">
                                    <SelectValue placeholder="Semester" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Semesters</SelectItem>
                                    <SelectItem value="FIRST">First Semester</SelectItem>
                                    <SelectItem value="SECOND">Second Semester</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button variant="outline" className="w-full sm:w-auto">
                                <Search className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Payments Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>Complete payment records</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="min-w-[120px]">Payment ID</TableHead>
                                    <TableHead className="min-w-[150px]">Student</TableHead>
                                    <TableHead className="min-w-[120px]">Matric No</TableHead>
                                    <TableHead className="min-w-[80px]">Level</TableHead>
                                    <TableHead className="min-w-[120px]">Semester</TableHead>
                                    <TableHead className="min-w-[100px]">Amount</TableHead>
                                    <TableHead className="min-w-[80px]">Status</TableHead>
                                    <TableHead className="min-w-[120px]">Date Paid</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPayments.map((payment) => {
                                    const student = studentMap[payment.user.userId];
                                    return (
                                        <TableRow key={payment.paymentId}>
                                            <TableCell className="font-medium">{payment.paymentId}</TableCell>
                                            <TableCell>
                                                {student ? `${student.firstName} ${student.lastName}` : 'Unknown'}
                                            </TableCell>
                                            <TableCell>{student?.matriculationNumber || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{payment.academicLevel}</Badge>
                                            </TableCell>
                                            <TableCell>{payment.semester || 'N/A'}</TableCell>
                                            <TableCell>₦{(payment.amount / 100).toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={payment.status === 'COMPLETED' ? 'default' : 'destructive'}>
                                                    {payment.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : 'N/A'}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                    {filteredPayments.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <CreditCard className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                            <p>No payments found</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminPayments;