import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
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
  DialogTrigger,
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

interface FarmOption {
  _id: string;
  name: string;
}

interface AnimalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farms: FarmOption[];
  defaultFarmId?: string;
  taxonomy: AnimalTaxonomy;
  animal?: Animal | null;
  loading?: boolean;
  onCreate: (values: AnimalCreateValues) => void;
  onUpdate: (values: AnimalUpdateValues) => void;
}

export function AnimalFormDialog({
  open,
  onOpenChange,
  farms,
  defaultFarmId,
  taxonomy,
  animal,
  loading,
  onCreate,
  onUpdate,
}: AnimalFormDialogProps) {
  const isEdit = Boolean(animal);

  const createForm = useForm<AnimalCreateValues>({
    resolver: zodResolver(animalCreateSchema),
    defaultValues: {
      farmId: '',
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
        name: animal.name ?? '',
        gender: animal.gender,
        animalType: animal.animalType,
        breed: animal.breed,
        birthDate: animal.birthDate?.slice(0, 10) ?? '',
        status: animal.status,
      });
    } else {
      createForm.reset({
        farmId: defaultFarmId ?? '',
        earTag: '',
        name: '',
        gender: 'female',
        animalType: 'buyukbas',
        breed: '',
        birthDate: '',
        status: 'active',
      });
    }
  }, [open, animal, defaultFarmId, createForm, updateForm]);

  function handleCreateSubmit(values: AnimalCreateValues) {
    onCreate(values);
    createForm.reset();
  }

  function handleUpdateSubmit(values: AnimalUpdateValues) {
    onUpdate(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEdit && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4" /> Yeni Hayvan
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Hayvanı Düzenle' : 'Yeni Hayvan'}</DialogTitle>
        </DialogHeader>

        {isEdit && animal ? (
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(handleUpdateSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-md border bg-muted/40 p-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Küpe No</p>
                  <p className="font-medium">{animal.earTag}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Çiftlik</p>
                  <p className="font-medium">
                    {farms.find((f) => f._id === animal.farmId)?.name ?? '-'}
                  </p>
                </div>
              </div>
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
                name="farmId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Çiftlik</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Çiftlik seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {farms.map((f) => (
                          <SelectItem key={f._id} value={f._id}>
                            {f.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="earTag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Küpe No</FormLabel>
                    <FormControl>
                      <Input placeholder="Küpe numarasını girin" {...field} />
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
