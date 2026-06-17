export interface DashboardSummary {
  farms: { total: number };
  animals: {
    total: number;
    active: number;
    sick: number;
    sold: number;
    dead: number;
  };
  devices: {
    total: number;
    online: number;
  };
  assignments: { active: number };
  healthDistribution: Array<{ status: string; count: number }>;
}
