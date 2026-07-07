import { useState } from 'react';
import { ChevronsUpDown, X } from 'lucide-react';
import {
  Badge,
  Button,
  Checkbox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@repo/ui';

interface PartnerOption {
  _id: string;
  name: string;
}

export function RolloutPartnerMultiSelect({
  partners,
  selectedIds,
  onToggle,
  getDeviceLabel,
}: {
  partners: PartnerOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  getDeviceLabel: (partnerId: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const selectedPartners = partners.filter(f => selectedIds.includes(f._id));

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          >
            <span className="text-muted-foreground">
              {selectedIds.length > 0 ? `${selectedIds.length} partner seçili` : 'Partner ara ve seç...'}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
          <Command>
            <CommandInput placeholder="Partner ara..." />
            <CommandList>
              <CommandEmpty>Partner bulunamadı.</CommandEmpty>
              <CommandGroup>
                {partners.map(f => {
                  const isChecked = selectedIds.includes(f._id);
                  return (
                    <CommandItem
                      key={f._id}
                      value={f.name}
                      onSelect={() => onToggle(f._id)}
                    >
                      <Checkbox checked={isChecked} className="pointer-events-none" />
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{getDeviceLabel(f._id)}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedPartners.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedPartners.map(f => (
            <Badge key={f._id} variant="secondary" className="gap-1 py-1 pr-1 font-normal">
              {f.name}
              <button
                type="button"
                onClick={() => onToggle(f._id)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
