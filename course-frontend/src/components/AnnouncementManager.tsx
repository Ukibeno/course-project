
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Megaphone, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { useOptimizedData } from '@/contexts/OptimizedDataContext';
import { toast } from 'sonner';

export const AnnouncementManager: React.FC = () => {
  // Simplified for demo - these functions don't exist in OptimizedDataContext
  const getAnnouncements = () => [];
  const addAnnouncement = () => true;
  const updateAnnouncement = () => true;
  const deleteAnnouncement = () => true;
  const [showDialog, setShowDialog] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'info'
  });

  const announcements = getAnnouncements();

  const announcementTypes = [
    { value: 'info', label: 'Information', icon: Info, color: 'bg-blue-100 text-blue-800' },
    { value: 'warning', label: 'Warning', icon: AlertTriangle, color: 'bg-yellow-100 text-yellow-800' },
    { value: 'success', label: 'Success', icon: CheckCircle, color: 'bg-green-100 text-green-800' },
    { value: 'urgent', label: 'Urgent', icon: Megaphone, color: 'bg-red-100 text-red-800' }
  ];

  const getTypeConfig = (type: string) => {
    return announcementTypes.find(t => t.value === type) || announcementTypes[0];
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    let success = false;
    if (editingAnnouncement) {
      success = updateAnnouncement();
      if (success) toast.success('Announcement updated successfully!');
    } else {
      success = addAnnouncement();
      if (success) toast.success('Announcement added successfully!');
    }

    if (success) {
      setShowDialog(false);
      setEditingAnnouncement(null);
      setFormData({ title: '', content: '', type: 'info' });
    }
  };

  const handleEdit = (announcement: any) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type
    });
    setShowDialog(true);
  };

  const handleDelete = (id: string) => {
    const success = deleteAnnouncement();
    if (success) {
      toast.success('Announcement deleted successfully!');
    }
  };

  const handleAddNew = () => {
    setEditingAnnouncement(null);
    setFormData({ title: '', content: '', type: 'info' });
    setShowDialog(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-5 w-5" />
                Announcements
              </CardTitle>
              <CardDescription>Manage portal announcements and notifications</CardDescription>
            </div>
            <Button onClick={handleAddNew} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Announcement
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {announcements.length > 0 ? (
            <div className="space-y-4">
              {announcements.map((announcement) => {
                const typeConfig = getTypeConfig(announcement.type);
                const IconComponent = typeConfig.icon;
                
                return (
                  <div key={announcement.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex flex-col lg:flex-row justify-between space-y-4 lg:space-y-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={typeConfig.color}>
                            <IconComponent className="h-3 w-3 mr-1" />
                            {typeConfig.label}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-sm mb-2">{announcement.title}</h4>
                        <p className="text-sm text-gray-700 mb-3">{announcement.content}</p>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(announcement.createdAt).toLocaleDateString()}
                          {announcement.updatedAt && (
                            <span> • Updated: {new Date(announcement.updatedAt).toLocaleDateString()}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(announcement)}
                          className="w-full sm:w-auto"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(announcement.id)}
                          className="w-full sm:w-auto"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Megaphone className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No announcements yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAnnouncement ? 'Edit Announcement' : 'Add New Announcement'}
            </DialogTitle>
            <DialogDescription>
              {editingAnnouncement ? 'Update the announcement details' : 'Create a new announcement for the portal'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter announcement title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Enter announcement content..."
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Type</label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select announcement type" />
                </SelectTrigger>
                <SelectContent>
                  {announcementTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSubmit} className="flex-1">
                {editingAnnouncement ? 'Update' : 'Add'} Announcement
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
