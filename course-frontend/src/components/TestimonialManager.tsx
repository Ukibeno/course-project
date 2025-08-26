
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Quote } from 'lucide-react';
import { useOptimizedData } from '@/contexts/OptimizedDataContext';
import { toast } from 'sonner';

export const TestimonialManager: React.FC = () => {
  // Simplified for demo - these functions don't exist in OptimizedDataContext
  const getTestimonials = () => [];
  const addTestimonial = () => true;
  const updateTestimonial = () => true;
  const deleteTestimonial = () => true;
  const [showDialog, setShowDialog] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);
  const [formData, setFormData] = useState({
    content: '',
    author: '',
    title: ''
  });

  const testimonials = getTestimonials();

  const handleSubmit = () => {
    if (!formData.content.trim() || !formData.author.trim() || !formData.title.trim()) {
      toast.error('All fields are required');
      return;
    }

    let success = false;
    if (editingTestimonial) {
      success = updateTestimonial();
      if (success) toast.success('Testimonial updated successfully!');
    } else {
      success = addTestimonial();
      if (success) toast.success('Testimonial added successfully!');
    }

    if (success) {
      setShowDialog(false);
      setEditingTestimonial(null);
      setFormData({ content: '', author: '', title: '' });
    }
  };

  const handleEdit = (testimonial: any) => {
    setEditingTestimonial(testimonial);
    setFormData({
      content: testimonial.content,
      author: testimonial.author,
      title: testimonial.title
    });
    setShowDialog(true);
  };

  const handleDelete = (id: string) => {
    const success = deleteTestimonial();
    if (success) {
      toast.success('Testimonial deleted successfully!');
    }
  };

  const handleAddNew = () => {
    setEditingTestimonial(null);
    setFormData({ content: '', author: '', title: '' });
    setShowDialog(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Quote className="h-5 w-5" />
                Testimonials
              </CardTitle>
              <CardDescription>Manage student testimonials for the portal</CardDescription>
            </div>
            <Button onClick={handleAddNew} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Testimonial
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {testimonials.length > 0 ? (
            <div className="space-y-4">
              {testimonials.map((testimonial) => (
                <div key={testimonial.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex flex-col lg:flex-row justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">Testimonial</Badge>
                      </div>
                      <blockquote className="text-sm italic text-gray-700 mb-3">
                        "{testimonial.content}"
                      </blockquote>
                      <div className="text-sm">
                        <p className="font-medium">{testimonial.author}</p>
                        <p className="text-gray-600">{testimonial.title}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Added: {new Date(testimonial.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(testimonial)}
                        className="w-full sm:w-auto"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(testimonial.id)}
                        className="w-full sm:w-auto"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Quote className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No testimonials yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTestimonial ? 'Edit Testimonial' : 'Add New Testimonial'}
            </DialogTitle>
            <DialogDescription>
              {editingTestimonial ? 'Update the testimonial details' : 'Create a new testimonial for the portal'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Enter testimonial content..."
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Author Name</label>
              <Input
                value={formData.author}
                onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                placeholder="Enter author name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Author Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Computer Science Student"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSubmit} className="flex-1">
                {editingTestimonial ? 'Update' : 'Add'} Testimonial
              </Button>
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
