// File: src/pages/PaymentSuccessPage.tsx

import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ApiService } from '@/services/api.service';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PaymentSuccessPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(5); // Increased countdown for better UX

    useEffect(() => {
        const paymentId = searchParams.get('payment_id');

        if (!paymentId) {
            setErrorMessage('No payment ID found in the URL.');
            setStatus('error');
            return;
        }

        const confirmPayment = async () => {
            try {
                await ApiService.confirmPayment(paymentId);
                toast.success('Payment successful!');
                setStatus('success');

                // --- THIS IS THE FIX ---
                // Add a query parameter to the URL to signal a refresh is needed.
                const countdownInterval = setInterval(() => {
                    setCountdown(prev => {
                        if (prev <= 1) {
                            clearInterval(countdownInterval);
                            // Redirect to the Courses page with the success flag
                            navigate('/courses?payment_success=true', { replace: true });
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

            } catch (error: any) {
                const message = error.message || 'An unknown error occurred during payment confirmation.';
                setErrorMessage(message);
                setStatus('error');
                toast.error(`Payment confirmation failed: ${message}`);
            }
        };

        confirmPayment();
    }, [searchParams, navigate]);
    
    const handleManualRedirect = () => {
        navigate(`/courses?payment_success=true`, { replace: true });
    };

    const renderContent = () => {
        switch (status) {
            case 'loading':
                return (
                    <div className="text-center">
                        <Loader2 className="h-12 w-12 mx-auto animate-spin text-blue-600" />
                        <p className="mt-4 text-lg font-medium text-gray-700">Verifying your payment...</p>
                        <p className="text-gray-500">Please do not close this window.</p>
                    </div>
                );
            case 'success':
                return (
                    <div className="text-center">
                        <CheckCircle className="h-12 w-12 mx-auto text-green-600" />
                        <p className="mt-4 text-lg font-medium text-gray-700">Payment Successful!</p>
                        <p className="text-gray-500">Your payment has been confirmed. Course enrollment is now available.</p>
                        <p className="text-sm text-gray-500 mt-3">
                            Redirecting in {countdown} second{countdown !== 1 ? 's' : ''}...
                        </p>
                        <Button onClick={handleManualRedirect} className="mt-4">
                            Go to Courses Now
                        </Button>
                    </div>
                );
            case 'error':
                return (
                    <div className="text-center">
                        <XCircle className="h-12 w-12 mx-auto text-red-600" />
                        <p className="mt-4 text-lg font-medium text-gray-700">Payment Failed</p>
                        <p className="text-gray-500 mb-4">{errorMessage}</p>
                        <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center">Payment Confirmation</CardTitle>
                </CardHeader>
                <CardContent>
                    {renderContent()}
                </CardContent>
            </Card>
        </div>
    );
};

export default PaymentSuccessPage;