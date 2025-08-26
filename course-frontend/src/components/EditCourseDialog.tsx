import { Check, ChevronsUpDown, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Course } from '@/types';
import {  CourseDto } from '@/types/api';
import { cn } from '@/lib/utils'; // Assumes you have this utility from shadcn/ui
import { useEffect, useState } from 'react';

interface EditCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onSave: (course: Course) => void;
  allCourses: Course[]; // Prop to receive all available courses
}

export const EditCourseDialog: React.FC<EditCourseDialogProps> = ({
  open,
  onOpenChange,
  course,
  onSave,
  allCourses // Destructure the allCourses prop
}) => {
  const [formData, setFormData] = useState<CourseDto | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  useEffect(() => {
    // When the dialog is opened with a course, initialize the form state
    if (course) {
      setFormData({
        courseCode: course.courseCode,
        title: course.title,
        description: course.description,
        creditUnit: course.creditUnit,
        department: course.department,
        academicLevel: course.academicLevel || 100, // Provide a fallback
        semester: course.semester,
        courseType: course.courseType,
        // Convert the array of prerequisite objects into an array of just their IDs
        prerequisiteIds: course.prerequisites.map(p => p.id),
      });
    }
  }, [course]);

  // Don't render anything until the course prop is valid
  if (!course) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => prev ? { ...prev, [name]: name === 'creditUnit' ? parseInt(value, 10) || 0 : value } : null);
  };

  const handleSelectChange = (name: keyof CourseDto, value: string | number) => {
    setFormData(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      // Reconstruct the full Course object to send back to the parent component
      const updatedCourse: Course = {
        ...course,
        ...formData,
        academicLevel: formData.academicLevel,
        // Reconstruct the prerequisites array from the IDs for the parent component
        prerequisites: formData.prerequisiteIds.map(id => {
            const prereqCourse = allCourses.find(c => c.id === id);
            // Return a minimal prerequisite object, as that's all the parent needs
            return { id, courseCode: prereqCourse?.courseCode || '', title: prereqCourse?.title || '' };
        })
      };
      onSave(updatedCourse);
    }
  };

  // Don't render the form until the formData has been initialized by the useEffect
  if (!formData) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>Loading...</DialogContent>
      </Dialog>
    );
  }

  // Derived state for displaying selected prerequisites
  const selectedPrerequisites = formData.prerequisiteIds
    .map(id => allCourses.find(c => c.id === id))
    .filter((c): c is Course => !!c);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Course: {course.courseCode}</DialogTitle>
          <DialogDescription>Make changes to the course details below.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="courseCode">Course Code</Label>
              <Input id="courseCode" name="courseCode" value={formData.courseCode} onChange={handleChange} required />
            </div>
            <div>
              <Label htmlFor="title">Course Title</Label>
              <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
            </div>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" value={formData.description} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="creditUnit">Credits</Label>
              <Input id="creditUnit" name="creditUnit" type="number" value={formData.creditUnit} onChange={handleChange} required />
            </div>
            <div>
              <Label htmlFor="academicLevel">Level</Label>
              <Select
                value={formData.academicLevel.toString()}
                onValueChange={(value) => handleSelectChange('academicLevel', parseInt(value, 10))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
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
              <Select
                value={formData.courseType}
                onValueChange={(value: 'CORE' | 'ELECTIVE') => handleSelectChange('courseType', value)}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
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
              <Select
                value={formData.semester}
                onValueChange={(value: 'FIRST' | 'SECOND') => handleSelectChange('semester', value)}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIRST">First Semester</SelectItem>
                  <SelectItem value="SECOND">Second Semester</SelectItem>
                </SelectContent>
              </Select>
            </div>
             <div>
              <Label htmlFor="department">Department</Label>
              <Input id="department" name="department" value={formData.department} onChange={handleChange} required />
            </div>
          </div>
          
          <div>
            <Label>Prerequisites</Label>
            <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px]">
              {selectedPrerequisites.map(prereq => (
                <Badge key={prereq.id} variant="secondary" className="flex items-center gap-1">
                  {prereq.courseCode}
                  <button
                    type="button"
                    className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                    onClick={() => {
                      setFormData(prev => prev ? { ...prev, prerequisiteIds: prev.prerequisiteIds.filter(id => id !== prereq.id) } : null);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" aria-expanded={popoverOpen} className="w-full justify-between mt-2">
                  Add a prerequisite...
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[550px] p-0">
                <Command>
                  <CommandInput placeholder="Search course code or title..." />
                  <CommandList>
                    <CommandEmpty>No course found.</CommandEmpty>
                    <CommandGroup>
                      {allCourses
                        .filter(c => c.id !== course.id && !formData.prerequisiteIds.includes(c.id))
                        .map(c => (
                          <CommandItem
                            key={c.id}
                            value={`${c.courseCode} ${c.title}`}
                            onSelect={() => {
                              setFormData(prev => prev ? { ...prev, prerequisiteIds: [...prev.prerequisiteIds, c.id] } : null);
                              setPopoverOpen(false);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", formData.prerequisiteIds.includes(c.id) ? "opacity-100" : "opacity-0")} />
                            {c.courseCode} - {c.title}
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};