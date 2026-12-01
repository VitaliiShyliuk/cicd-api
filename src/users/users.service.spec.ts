import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { User } from './schemas/user.schema';
import { UsersService } from './users.service';

const ID = '665f1c2b9a1e4b2f8c3d4e5f';
const user = { _id: ID, email: 'john@example.com', name: 'John' };

// Helper: mimics a Mongoose Query with chainable .sort() and .exec()
const query = <T>(result: T) => {
  const q = { sort: jest.fn(), exec: jest.fn().mockResolvedValue(result) };
  q.sort.mockReturnValue(q);
  return q;
};

describe('UsersService', () => {
  let service: UsersService;
  const userModel = {
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: getModelToken(User.name), useValue: userModel }],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('findAll returns users', async () => {
    userModel.find.mockReturnValue(query([user]));
    await expect(service.findAll()).resolves.toEqual([user]);
  });

  it('findOne returns a user', async () => {
    userModel.findById.mockReturnValue(query(user));
    await expect(service.findOne(ID)).resolves.toEqual(user);
  });

  it('findOne throws NotFound when user is missing', async () => {
    userModel.findById.mockReturnValue(query(null));
    await expect(service.findOne(ID)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('create returns the created user', async () => {
    userModel.create.mockResolvedValue(user);
    await expect(service.create({ email: user.email, name: user.name })).resolves.toEqual(user);
  });

  it('create throws Conflict on duplicate email', async () => {
    userModel.create.mockRejectedValue({ code: 11000 });
    await expect(service.create({ email: user.email, name: user.name })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('update throws NotFound when user is missing', async () => {
    userModel.findByIdAndUpdate.mockReturnValue(query(null));
    await expect(service.update(ID, { name: 'Jane' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('remove throws NotFound when user is missing', async () => {
    userModel.findByIdAndDelete.mockReturnValue(query(null));
    await expect(service.remove(ID)).rejects.toBeInstanceOf(NotFoundException);
  });
});
