import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui';
import { firmwareUpdateSchema, type FirmwareUpdateInput } from '../schemas/deviceSchema';

interface DeviceFirmwareFormProps {
  currentVersion?: string;
  loading?: boolean;
  onSubmit: (values: FirmwareUpdateInput) => void;
}

export function DeviceFirmwareForm({ currentVersion, loading, onSubmit }: DeviceFirmwareFormProps) {
  const form = useForm<FirmwareUpdateInput>({
    resolver: zodResolver(firmwareUpdateSchema),
    defaultValues: { firmwareVersion: currentVersion ?? '' },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Firmware Güncelle</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-wrap items-end gap-4">
            <FormField
              control={form.control}
              name="firmwareVersion"
              render={({ field }) => (
                <FormItem className="min-w-[200px] flex-1">
                  <FormLabel>Versiyon</FormLabel>
                  <FormControl>
                    <Input placeholder="1.0.1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading}>
              Güncelle
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
