import { Op } from 'sequelize';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { UserService } from './user.service';

describe('UserService listing', () => {
  it('applies q to name, email and username', async () => {
    const users = {
      findAndCountAll: jest.fn().mockResolvedValue({ count: 0, rows: [] }),
    };
    const service = new UserService(users as any);

    await service.findAll({ q: 'maya', limit: 10, offset: 0 } as ListQueryDto);

    const where = users.findAndCountAll.mock.calls[0][0].where;
    expect(where[Op.or]).toEqual([
      { name: { [Op.like]: '%maya%' } },
      { email: { [Op.like]: '%maya%' } },
      { username: { [Op.like]: '%maya%' } },
    ]);
  });
});
