import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { DashboardService } from './dashboard.service';
import { MESSAGES } from '../../common/messages';

/** Sahiplik kontrolü ve aggregate filtrelerini gerçek Mongo olmadan doğrular. */
describe('DashboardService.getSummary', () => {
  const userId = new Types.ObjectId().toString();
  const farmId = new Types.ObjectId();

  function setup() {
    const animalModel = {
      aggregate: jest.fn().mockResolvedValue([
        { _id: 'active', count: 3 },
        { _id: 'sick', count: 1 },
      ]),
    };
    const deviceModel = {
      find: jest.fn().mockReturnValue({ distinct: jest.fn().mockResolvedValue([]) }),
      aggregate: jest.fn().mockResolvedValue([
        { _id: 'online', count: 2 },
        { _id: 'offline', count: 1 },
      ]),
    };
    const assignmentModel = { countDocuments: jest.fn().mockResolvedValue(2) };
    const farmsService = {
      findOne: jest.fn().mockResolvedValue({ _id: farmId }),
      getUserFarmIds: jest.fn().mockResolvedValue([farmId]),
    };
    const service = new DashboardService(
      animalModel as never,
      deviceModel as never,
      assignmentModel as never,
      farmsService as never,
    );
    return { service, animalModel, deviceModel, assignmentModel, farmsService };
  }

  it('başkasının çiftliği istenirse reddeder ve hiçbir sayım sorgusu çalışmaz', async () => {
    const { service, animalModel, deviceModel, farmsService } = setup();
    farmsService.findOne.mockRejectedValue(
      new NotFoundException(MESSAGES.farms.error.notFound),
    );

    await expect(service.getSummary(userId, farmId.toString())).rejects.toThrow(
      NotFoundException,
    );
    expect(farmsService.findOne).toHaveBeenCalledWith(farmId.toString(), userId);
    expect(animalModel.aggregate).not.toHaveBeenCalled();
    expect(deviceModel.aggregate).not.toHaveBeenCalled();
    expect(deviceModel.find).not.toHaveBeenCalled();
  });

  it('farmId verildiğinde sahipliği doğrular; aggregate ObjectId ile ve silinmişler hariç çalışır', async () => {
    const { service, animalModel, deviceModel, farmsService } = setup();

    const summary = await service.getSummary(userId, farmId.toString());

    expect(farmsService.findOne).toHaveBeenCalledWith(farmId.toString(), userId);
    expect(farmsService.getUserFarmIds).not.toHaveBeenCalled();

    for (const model of [animalModel, deviceModel]) {
      const [pipeline] = model.aggregate.mock.calls[0];
      const match = pipeline[0].$match;
      // aggregate cast yapmaz — string yerine ObjectId verilmezse sayımlar 0 gelir
      expect(match.farmId.$in.some((v: unknown) => v instanceof Types.ObjectId)).toBe(true);
      expect(match.deletedAt).toBeNull();
    }

    expect(summary.farms.total).toBe(1);
    expect(summary.animals).toEqual({ total: 4, active: 3, sick: 1, sold: 0, dead: 0 });
    expect(summary.devices).toEqual({ total: 3, online: 2 });
    expect(summary.assignments.active).toBe(2);
  });

  it('farmId yoksa yalnızca kullanıcının kendi çiftlikleri kapsanır', async () => {
    const { service, farmsService } = setup();

    await service.getSummary(userId);

    expect(farmsService.findOne).not.toHaveBeenCalled();
    expect(farmsService.getUserFarmIds).toHaveBeenCalledWith(userId);
  });
});
