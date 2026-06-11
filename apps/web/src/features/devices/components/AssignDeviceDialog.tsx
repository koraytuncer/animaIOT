import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { assignmentSchema, type AssignmentFormValues } from '../schemas/deviceSchema';

interface AnimalOption {
  _id: string;
  earTag: string;
  name?: string;
}

interface AssignDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  animals: AnimalOption[];
  loading?: boolean;
  onSubmit: (values: AssignmentFormValues) => void;
}

export function AssignDeviceDialog({ open, onOpenChange, animals, loading, onSubmit }: AssignDeviceDialogProps) {
  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: { animalId: '' },
  });

  // Dialog her açıldığında formu sıfırla.
  useEffect(() => {
    if (open) form.reset({ animalId: '' });
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cihazı Hayvana Ata</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="animalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hayvan</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Hayvan seçin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {animals.map((a) => (
                        <SelectItem key={a._id} value={a._id}>
                          {a.earTag} {a.name ? `- ${a.name}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                Ata
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
