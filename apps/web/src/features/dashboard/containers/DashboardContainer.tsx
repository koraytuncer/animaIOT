import { useActiveAssignments, useDevices } from '@/features/devices/hooks/useDevices';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';
import { ChartAreaInteractive } from '../components/ChartAreaInteractive';
import { DataTable } from '../components/DataTable';
import { SectionCards } from '../components/SectionCards';

export function DashboardContainer() {
  const { farmId, queryOptions, hydrated } = useActiveFarmScope();
  const { data: farms = [] } = useFarms();
  const { data: animals = [] } = useAnimals(farmId, queryOptions);
  const { data: devices = [] } = useDevices(farmId, queryOptions);
  const { data: assignments = [] } = useActiveAssignments();
  const activeFarm = farms.find((farm) => farm._id === farmId);

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards
            farms={farms}
            animals={animals}
            devices={devices}
            assignments={assignments}
            hasActiveFarm={hydrated && !!farmId}
          />
          <div className="px-4 lg:px-6">
            <ChartAreaInteractive animals={animals} />
          </div>
          <DataTable animals={animals} activeFarmName={activeFarm?.name} />
        </div>
      </div>
    </div>
  );
}
