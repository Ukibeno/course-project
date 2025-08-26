
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  Edit, 
  Save, 
  Plus, 
  Trash2, 
  BookOpen,
  Star,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { useOptimizedData } from '@/contexts/OptimizedDataContext';
import { TestimonialManager } from '@/components/TestimonialManager';
import { AnnouncementManager } from '@/components/AnnouncementManager';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const AdminPortal = () => {
  // Simplified for demo - these functions don't exist in OptimizedDataContext
  const portalContent = {
    hero: { title: 'Welcome to Our Portal', subtitle: 'Your gateway to academic excellence', ctaText: 'Get Started' },
    features: []
  };
  const updateHeroContent = () => true;
  const addFeature = () => true;
  const updateFeature = () => true;
  const deleteFeature = () => true;
  const getTestimonials = () => [];
  const getAnnouncements = () => [];

  const [previewMode, setPreviewMode] = useState(false);
  const [heroData, setHeroData] = useState(portalContent.hero);
  const [features, setFeatures] = useState(portalContent.features);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string } | null>(null);
  const [showAddFeatureDialog, setShowAddFeatureDialog] = useState(false);
  const [newFeature, setNewFeature] = useState({ title: '', description: '', icon: 'BookOpen' });

  const testimonials = getTestimonials();
  const announcements = getAnnouncements();

  const handleSaveHero = () => {
    const success = updateHeroContent();
    if (success) {
      toast.success('Hero section updated successfully!');
    } else {
      toast.error('Failed to update hero section');
    }
  };

  const handleAddFeature = () => {
    if (!newFeature.title || !newFeature.description) {
      toast.error('Please fill in all fields');
      return;
    }

    const success = addFeature();
    if (success) {
      toast.success('Feature added successfully!');
      setFeatures(prev => [...prev, {
        id: Date.now().toString(),
        ...newFeature
      }]);
      setNewFeature({ title: '', description: '', icon: 'BookOpen' });
      setShowAddFeatureDialog(false);
    } else {
      toast.error('Failed to add feature');
    }
  };

  const handleUpdateFeature = (id: string, title: string, description: string) => {
    const feature = features.find(f => f.id === id);
    if (!feature) return;

    const success = updateFeature();
    if (success) {
      setFeatures(prev => prev.map(f => 
        f.id === id ? { ...f, title, description } : f
      ));
      toast.success('Feature updated successfully!');
    } else {
      toast.error('Failed to update feature');
    }
  };

  const handleDeleteFeature = (id: string) => {
    setDeleteTarget({ type: 'feature', id });
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'feature') {
      const success = deleteFeature();
      if (success) {
        setFeatures(prev => prev.filter(f => f.id !== deleteTarget.id));
        toast.success('Feature deleted successfully!');
      } else {
        toast.error('Failed to delete feature');
      }
    }

    setDeleteTarget(null);
    setShowDeleteDialog(false);
  };

  const renderPreview = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header Preview */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">Departmental Course Portal</span>
                <p className="text-xs text-blue-600 font-medium">Computer Science Dept.</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-4">
              <Button variant="outline" className="border-blue-600 text-blue-600">Sign Up</Button>
              <Button className="bg-blue-600">Login</Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Preview */}
      <section className="relative py-12 sm:py-20 overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 sm:mb-6 bg-blue-100 text-blue-800">
            🎓 Computer Science Department Portal
          </Badge>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
            {heroData.title}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
            {heroData.subtitle}
          </p>
          <Button size="lg" className="bg-blue-600 w-full sm:w-auto">
            {heroData.ctaText}
          </Button>
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">Platform Features</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {features.map((feature) => (
              <Card key={feature.id} className="text-center">
                <CardHeader>
                  <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <CardTitle className="text-base sm:text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Preview */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">What Students Say</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id}>
                <CardContent className="pt-6">
                  <div className="flex mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                  <div>
                    <p className="font-semibold">{testimonial.author}</p>
                    <p className="text-sm text-gray-500">{testimonial.title}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements Preview */}
      {announcements.length > 0 && (
        <section className="py-12 sm:py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">Latest Announcements</h2>
            <div className="space-y-4 max-w-4xl mx-auto">
              {announcements.slice(0, 3).map((announcement) => (
                <Card key={announcement.id}>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">{announcement.title}</h3>
                    <p className="text-gray-600">{announcement.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );

  if (previewMode) {
    return (
      <div className="relative">
        <div className="fixed top-4 right-4 z-50">
          <Button onClick={() => setPreviewMode(false)} className="bg-blue-600">
            <Edit className="h-4 w-4 mr-2" />
            Exit Preview
          </Button>
        </div>
        {renderPreview()}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 lg:p-6">
      <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:justify-between sm:items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Portal Content Management</h1>
          <p className="text-sm sm:text-base text-gray-600">Manage your departmental course portal content</p>
        </div>
        <Button onClick={() => setPreviewMode(true)} className="bg-blue-600 w-full sm:w-auto">
          <Eye className="h-4 w-4 mr-2" />
          Preview Portal
        </Button>
      </div>

      <Tabs defaultValue="hero" className="space-y-4 sm:space-y-6">
        <div className="overflow-x-auto">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 min-w-fit">
            <TabsTrigger value="hero" className="text-xs sm:text-sm">Hero Section</TabsTrigger>
            <TabsTrigger value="features" className="text-xs sm:text-sm">Features</TabsTrigger>
            <TabsTrigger value="testimonials" className="text-xs sm:text-sm">Testimonials</TabsTrigger>
            <TabsTrigger value="announcements" className="text-xs sm:text-sm">Announcements</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs sm:text-sm">Settings</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="hero" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
              <CardDescription>Manage the main hero section of your landing page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hero-title">Main Title</Label>
                <Input
                  id="hero-title"
                  value={heroData.title}
                  onChange={(e) => setHeroData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hero-subtitle">Subtitle</Label>
                <Textarea
                  id="hero-subtitle"
                  value={heroData.subtitle}
                  onChange={(e) => setHeroData(prev => ({ ...prev, subtitle: e.target.value }))}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hero-cta">Call to Action Text</Label>
                <Input
                  id="hero-cta"
                  value={heroData.ctaText}
                  onChange={(e) => setHeroData(prev => ({ ...prev, ctaText: e.target.value }))}
                />
              </div>
              <Button onClick={handleSaveHero} className="w-full sm:w-auto">
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:justify-between sm:items-center">
            <h2 className="text-lg sm:text-xl font-semibold">Platform Features</h2>
            <Button onClick={() => setShowAddFeatureDialog(true)} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Feature
            </Button>
          </div>
          
          <div className="grid gap-4">
            {features.map((feature) => (
              <Card key={feature.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col space-y-4 lg:flex-row lg:justify-between lg:items-start lg:space-y-0">
                    <div className="flex-1 space-y-2 lg:pr-4">
                      <Input
                        value={feature.title}
                        onChange={(e) => setFeatures(prev => 
                          prev.map(f => f.id === feature.id ? { ...f, title: e.target.value } : f)
                        )}
                        onBlur={() => handleUpdateFeature(feature.id, feature.title, feature.description)}
                        className="font-semibold"
                        placeholder="Feature title"
                      />
                      <Textarea
                        value={feature.description}
                        onChange={(e) => setFeatures(prev => 
                          prev.map(f => f.id === feature.id ? { ...f, description: e.target.value } : f)
                        )}
                        onBlur={() => handleUpdateFeature(feature.id, feature.title, feature.description)}
                        rows={2}
                        placeholder="Feature description"
                      />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 w-full lg:w-auto"
                      onClick={() => handleDeleteFeature(feature.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="testimonials">
          <TestimonialManager />
        </TabsContent>

        <TabsContent value="announcements">
          <AnnouncementManager />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Portal Settings</CardTitle>
              <CardDescription>Configure general portal settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department Name</Label>
                  <Input defaultValue="Computer Science Department" />
                </div>
                <div className="space-y-2">
                  <Label>Portal Theme Color</Label>
                  <Input type="color" defaultValue="#2563eb" className="w-full h-10" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input defaultValue="portal@cs.university.edu.ng" />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input defaultValue="+234 (0) 800 PORTAL" />
                </div>
              </div>
              <Button onClick={() => toast.success('Settings saved successfully!')} className="w-full sm:w-auto">
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Feature Dialog */}
      <AlertDialog open={showAddFeatureDialog} onOpenChange={setShowAddFeatureDialog}>
        <AlertDialogContent className="mx-4 max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Add New Feature</AlertDialogTitle>
            <AlertDialogDescription>
              Create a new feature for the portal homepage
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Feature Title</Label>
              <Input
                value={newFeature.title}
                onChange={(e) => setNewFeature(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter feature title"
              />
            </div>
            <div>
              <Label>Feature Description</Label>
              <Textarea
                value={newFeature.description}
                onChange={(e) => setNewFeature(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter feature description"
                rows={3}
              />
            </div>
          </div>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleAddFeature} className="w-full sm:w-auto">Add Feature</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="mx-4 max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the {deleteTarget?.type}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 w-full sm:w-auto">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminPortal;
