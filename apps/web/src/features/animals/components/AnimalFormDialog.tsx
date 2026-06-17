import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { EarTagInput } from './EarTagInput';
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
import {
  animalCreateSchema,
  animalUpdateSchema,
  type AnimalCreateValues,
  type AnimalUpdateValues,
} from '../schemas/animalSchema';
import type { Animal, AnimalStatus } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { AnimalTaxonomyFields } from './AnimalTaxonomyFields';

const STATUS_OPTIONS: { value: AnimalStatus; label: string }[] = [
  { value: 'active', label: 'Aktif' },
  { value: 'sick', label: 'Hasta' },
  { value: 'sold', label: 'Satıldı' },
  { value: 'dead', label: 'Öldü' },
];

interface AnimalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taxonomy: AnimalTaxonomy;
  animal?: Animal | null;
  loading?: boolean;
  showTrigger?: boolean;
  onCreateOpen?: () => void;
  onCreate: (values: AnimalCreateValues) => void;
  onUpdate: (values: AnimalUpdateValues) => void;
}

export function AnimalFormDialog({
  open,
  onOpenChange,
  taxonomy,
  animal,
  loading,
  showTrigger = true,
  onCreateOpen,
  onCreate,
  onUpdate,
}: AnimalFormDialogProps) {
  const isEdit = Boolean(animal);

  const createForm = useForm<AnimalCreateValues>({
    resolver: zodResolver(animalCreateSchema),
    defaultValues: {
      earTag: '',
      name: '',
      gender: 'female',
      animalType: 'buyukbas',
      breed: '',
      birthDate: '',
      status: 'active',
    },
  });

  const updateForm = useForm<AnimalUpdateValues>({
    resolver: zodResolver(animalUpdateSchema),
    defaultValues: {
      earTag: '',
      name: '',
      gender: 'female',
      animalType: 'buyukbas',
      breed: '',
      birthDate: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (animal) {
      updateForm.reset({
        earTag: animal.earTag,
        name: animal.name ?? '',
        gender: animal.gender,
        animalType: animal.animalType,
        breed: animal.breed,
        birthDate: animal.birthDate?.slice(0, 10) ?? '',
        status: animal.status,
      });
    } else {
      createForm.reset({
        earTag: '',
        name: '',
        gender: 'female',
        animalType: 'buyukbas',
        breed: '',
        birthDate: '',
        status: 'active',
      });
    }
  }, [open, animal, createForm, updateForm]);

  function handleCreateSubmit(values: AnimalCreateValues) {
    onCreate(values);
    createForm.reset();
  }

  function handleUpdateSubmit(values: AnimalUpdateValues) {
    onUpdate(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <Button
          type="button"
          onClick={() => {
            onCreateOpen?.();
            onOpenChange(true);
          }}
        >
          <Plus className="h-4 w-4" /> Yeni Hayvan
        </Button>
      )}
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Hayvanı Düzenle' : 'Yeni Hayvan'}</DialogTitle>
        </DialogHeader>

        {isEdit && animal ? (
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(handleUpdateSubmit)} className="space-y-4">
              <FormField
                control={updateForm.control}
                name="earTag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Küpe No</FormLabel>
                    <FormControl>
                      <EarTagInput
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        excludeId={animal._id}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={updateForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>İsim</FormLabel>
                    <FormControl>
                      <Input placeholder="Hayvan adını girin" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AnimalTaxonomyFields
                taxonomy={taxonomy}
                control={updateForm.control}
                watch={updateForm.watch}
                setValue={updateForm.setValue}
              />
              <div className="grid grid-cols-2 gap-2">
                <FormField
                  control={updateForm.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doğum Tarihi</FormLabel>
                      <FormControl>
                        <DatePicker value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durum</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Durum seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  Güncelle
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="earTag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Küpe No</FormLabel>
                    <FormControl>
                      <EarTagInput
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>İsim</FormLabel>
                    <FormControl>
                      <Input placeholder="Hayvan adını girin" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AnimalTaxonomyFields
                taxonomy={taxonomy}
                control={createForm.control}
                watch={createForm.watch}
                setValue={createForm.setValue}
              />
              <div className="grid grid-cols-2 gap-2">
                <FormField
                  control={createForm.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doğum Tarihi</FormLabel>
                      <FormControl>
                        <DatePicker value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Durum</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Durum seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  Kaydet
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
