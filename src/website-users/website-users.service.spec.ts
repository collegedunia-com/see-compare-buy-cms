import { Op } from 'sequelize';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { WebsiteUsersService } from './website-users.service';

describe('WebsiteUsersService listing', () => {
  it('applies q to both name and email', async () => {
    const users = {
      findAndCountAll: jest.fn().mockResolvedValue({ count: 0, rows: [] }),
    };
    const service = new WebsiteUsersService(users as any, {} as any, {} as any);

    await service.findAll({
      q: 'piyush',
      limit: 10,
      offset: 0,
    } as ListQueryDto);

    const where = users.findAndCountAll.mock.calls[0][0].where;
    expect(where[Op.or]).toEqual([
      { name: { [Op.like]: '%piyush%' } },
      { email: { [Op.like]: '%piyush%' } },
    ]);
  });
});
