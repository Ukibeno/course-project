
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen, 
  Users, 
  Calendar, 
  GraduationCap, 
  ChevronRight, 
  CreditCard,
  MessageSquare,
  BarChart3,
  Clock,
  CheckCircle,
  Star,
  Code,
  Database,
  Globe,
  Smartphone,
  ArrowRight,
  Github,
  Mail,
  Phone,
  MapPin,
  UserCheck,
  FileCheck
} from 'lucide-react';

const Index = () => {
  const features = [
    {
      icon: BookOpen,
      title: "Smart Course Catalog",
      description: "Browse 200+ courses across Computer Science with AI-powered recommendations and real-time availability."
    },
    {
      icon: Users,
      title: "One-Click Enrollment",
      description: "Streamlined registration process with instant approval notifications and waitlist management."
    },
    {
      icon: BarChart3,
      title: "Academic Analytics",
      description: "Track your GPA, course progress, and graduation timeline with detailed performance insights."
    },
    {
      icon: CreditCard,
      title: "Digital Payments",
      description: "Secure online payment system for NACOS dues, course fees, and departmental charges."
    },
    {
      icon: MessageSquare,
      title: "Course Reviews",
      description: "Rate and review courses to help fellow students make informed academic decisions."
    },
    {
      icon: UserCheck,
      title: "Student Management",
      description: "Comprehensive student oversight and enrollment management for department administrators."
    }
  ];

  const stats = [
    { number: "2,500+", label: "Active Students" },
    { number: "200+", label: "Available Courses" },
    { number: "98%", label: "Success Rate" },
    { number: "24/7", label: "System Uptime" }
  ];

  const testimonials = [
    {
      name: "Adebayo Samuel",
      level: "400L Student",
      text: "This portal made course registration so much easier. I can track everything in one place!",
      rating: 5
    },
    {
      name: "Fatima Mohammed",
      level: "300L Student", 
      text: "The payment system is seamless and the course reviews helped me choose the best electives.",
      rating: 5
    },
    {
      name: "Chidi Okafor",
      level: "200L Student",
      text: "Real-time notifications for course approvals saved me so much time and stress.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Code className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="min-w-0">
                <span className="text-lg sm:text-xl font-bold text-gray-900 block">Departmental Course Portal</span>
                <p className="text-xs text-blue-600 font-medium hidden sm:block">Computer Science Dept.</p>
              </div>
            </div>
            <div className="hidden lg:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-blue-600 transition-colors">Features</a>
              <a href="#about" className="text-gray-600 hover:text-blue-600 transition-colors">About</a>
              <a href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors">Contact</a>
              <div className="flex items-center space-x-2">
                <Link to="/signup">
                  <Button variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white">
                    Sign Up
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Login
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:hidden flex items-center space-x-2">
              <Link to="/signup">
                <Button size="sm" variant="outline" className="text-xs px-3">Sign Up</Button>
              </Link>
              <Link to="/login">
                <Button size="sm" className="text-xs px-3">Login</Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 sm:py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-blue-100 text-blue-800 hover:bg-blue-200">
              🎓 Computer Science Department Portal
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Your Gateway to
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600"> Academic Excellence</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Streamline your Computer Science journey with our comprehensive platform. 
              From course enrollment to NACOS payments, everything you need for academic success in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/login">
                <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
                  Get Started Now
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-blue-100 text-blue-800">Platform Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for CS Success
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform provides cutting-edge tools designed specifically for Computer Science students and faculty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-0 shadow-lg">
                  <CardHeader className="pb-4">
                    <div className="mb-4 p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Quick Actions for CS Students
            </h2>
            <p className="text-xl text-blue-100">
              Essential tasks made simple and accessible
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white hover:bg-white/20 transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <CreditCard className="mr-3 h-6 w-6" />
                  Pay NACOS Dues
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-blue-100 mb-4">
                  Secure online payment system for your National Association of Computer Science Students dues and departmental fees.
                </p>
                <Link to="/login">
                  <Button variant="secondary" className="w-full">
                    Make Payment
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white hover:bg-white/20 transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <MessageSquare className="mr-3 h-6 w-6" />
                  Review Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-blue-100 mb-4">
                  Share your experience and help improve the Computer Science curriculum by reviewing courses you've taken.
                </p>
                <Link to="/login">
                  <Button variant="secondary" className="w-full">
                    Write Review
                    <Star className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-blue-100 text-blue-800">Student Testimonials</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              What CS Students Say
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
                  <div>
                    <p className="font-semibold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.level}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-gray-900 to-blue-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Transform Your CS Journey?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of Computer Science students who are already using our Departmental Course Portal to excel in their academic pursuits.
          </p>
          <Link to="/login">
            <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 text-lg px-8 py-3">
              Start Your Journey Today
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <Code className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="text-xl font-bold">Departmental Course Portal</span>
                  <p className="text-sm text-blue-400">Computer Science Department</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4 max-w-md">
                Empowering the next generation of computer scientists with cutting-edge tools and seamless academic management.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white p-2">
                  <Github className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white p-2">
                  <Mail className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
                <li><Link to="/signup" className="hover:text-white transition-colors">Sign Up</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              </ul>
            </div>
            
            <div id="contact">
              <h3 className="font-semibold mb-4">Contact Info</h3>
              <ul className="space-y-2 text-gray-400">
                <li className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  Computer Science Dept.
                </li>
                <li className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  +234 (0) 800 PORTAL
                </li>
                <li className="flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  portal@cs.university.edu.ng
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 Departmental Course Portal - Computer Science Department. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
