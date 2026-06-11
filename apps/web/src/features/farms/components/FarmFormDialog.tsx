import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import type { Farm } from '../types/farmTypes';

interface FarmFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farm?: Farm | null;
  loading?: boolean;
  /** false verilirse "Yeni Çiftlik" trigger butonu render edilmez (dışarıdan açılır, örn. sidebar). */
  showTrigger?: boolean;
  onCreate: (values: FarmFormValues) => void;
  onUpdate: (values: FarmFormValues) => void;
}

export function FarmFormDialog({
  open,
  onOpenChange,
  farm,
  loading,
  showTrigger = true,
  onCreate,
  onUpdate,
}: FarmFormDialogProps) {
  const isEdit = Boolean(farm);

  const form = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: { name: '', city: '' },
  });

  useEffect(() => {
    if (!open) return;
    if (farm) {
      form.reset({ name: farm.name, city: farm.city ?? '' });
    } else {
      form.reset({ name: '', city: '' });
    }
  }, [open, farm, form]);

  function handleSubmit(values: FarmFormValues) {
    if (isEdit) {
      onUpdate(values);
    } else {
      onCreate(values);
      form.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEdit && showTrigger && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4" /> Yeni Çiftlik
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Çiftliği Düzenle' : 'Yeni Çiftlik'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Çiftlik Adı</FormLabel>
                  <FormControl>
                    <Input placeholder="Çiftlik adını girin" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Şehir</FormLabel>
                  <FormControl>
                    <Input placeholder="Şehir girin" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {isEdit ? 'Güncelle' : 'Kaydet'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
