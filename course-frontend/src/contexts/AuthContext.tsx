import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthResponse } from '@/types';
import { UserRegistrationDto } from '@/types/api';
import { ApiService } from '@/services/api.service';
import { jwtDecode } from 'jwt-decode';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: { usernameOrEmailOrMatricNo: string; password: string }) => Promise<User>;
  signup: (userData: UserRegistrationDto) => Promise<AuthResponse>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

const getRoleFromAuthorities = (authorities: string): 'ADMIN' | 'STUDENT' => {
    if (authorities && authorities.includes('ROLE_ADMIN')) {
        return 'ADMIN';
    }
    return 'STUDENT';
};

// Helper function to safely decode and validate JWT
const decodeAndValidateToken = (token: string): any | null => {
    try {
        const decoded = jwtDecode<any>(token);
        
        // Check if token is expired
        if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
            console.log('Token is expired');
            return null;
        }
        
        // Validate required fields
        if (!decoded.sub || !decoded.userId || !decoded.email) {
            console.log('Token missing required fields');
            return null;
        }
        
        return decoded;
    } catch (error) {
        console.error('Failed to decode token:', error);
        return null;
    }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        console.log('AuthProvider: Checking for saved token');
        const savedToken = localStorage.getItem('accessToken');
        
        if (savedToken) {
            const decodedToken = decodeAndValidateToken(savedToken);
            
            if (decodedToken) {
                console.log('AuthProvider: Valid token found, creating user');
                const currentUser: User = {
                    userId: decodedToken.userId,
                    email: decodedToken.email,
                    username: decodedToken.sub,
                    role: getRoleFromAuthorities(decodedToken.authorities || ''),
                    authorities: decodedToken.authorities || '',
                    profile: decodedToken.profile || {
                firstName: decodedToken.firstName || '',
                lastName: decodedToken.lastName || '',
                matriculationNumber: decodedToken.matriculationNumber || '', // CORRECTED: Use correct field name
                academicLevel: decodedToken.academicLevel || '',
                semester: decodedToken.semester || '',
                currentAcademicYear: decodedToken.currentAcademicYear || '',
            }
                };
                setUser(currentUser);
                setToken(savedToken);
            } else {
                console.log('AuthProvider: Invalid token, removing from storage');
                localStorage.removeItem('accessToken');
            }
        } else {
            console.log('AuthProvider: No saved token found');
        }
        
        setIsLoading(false);
    }, []);

    const handleAuthResponse = (authResponse: AuthResponse): User => {
        console.log('AuthContext: Handling auth response');
        
        // The ApiService.login() returns AuthResponse directly due to the wrapper handling
        const accessToken = authResponse.accessToken;
        
        if (!accessToken) {
            throw new Error('No access token received from login response');
        }
        
        const decodedToken = decodeAndValidateToken(accessToken);
        
        if (!decodedToken) {
            throw new Error('Invalid access token received');
        }
        
        const newUser: User = {
            userId: decodedToken.userId,
            email: decodedToken.email,
            username: decodedToken.sub,
            role: getRoleFromAuthorities(decodedToken.authorities || ''),
            authorities: decodedToken.authorities || '',
            profile: decodedToken.profile || {
                firstName: decodedToken.firstName || '',
                lastName: decodedToken.lastName || '',
                matricNo: decodedToken.matricNo || '',
                matriculationNumber: decodedToken.matriculationNumber || '', // CORRECTED: Use correct field name
                academicLevel: decodedToken.academicLevel || '',
                semester: decodedToken.semester || '',
                currentAcademicYear: decodedToken.currentAcademicYear || '',
            }
        };
        
        console.log('AuthContext: Setting user and token');
        setUser(newUser);
        setToken(accessToken);
        localStorage.setItem('accessToken', accessToken);
        
        return newUser;
    };

    const login = async (credentials: { usernameOrEmailOrMatricNo: string; password: string }): Promise<User> => {
        try {
            console.log('AuthContext: Attempting login');
            const response = await ApiService.login(credentials);
            console.log('AuthContext: Login response received');
            return handleAuthResponse(response);
        } catch (error) {
            console.error('AuthContext: Login failed:', error);
            throw error;
        }
    };
    
   // ...
const signup = async (userData: UserRegistrationDto): Promise<AuthResponse> => {
    try {
        console.log('AuthContext: Attempting signup');
        const response = await ApiService.signup(userData); // Await the API call
        console.log('AuthContext: Signup successful');
        return response; // CORRECTED: Return the AuthResponse
    } catch (error) {
        console.error('AuthContext: Signup failed:', error);
        throw error;
    }
};


    const logout = () => {
        console.log('AuthContext: Logging out user');
        setUser(null);
        setToken(null);
        localStorage.removeItem('accessToken');
        
        // Use replace instead of href to avoid potential navigation issues
        window.location.replace('/login');
    };

    const contextValue: AuthContextType = {
        user,
        token,
        login,
        signup,
        logout,
        isLoading
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

