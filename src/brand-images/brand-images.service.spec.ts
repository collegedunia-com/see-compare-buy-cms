import { BrandImagesService } from './brand-images.service';

describe('BrandImagesService', () => {
  const images = { create: jest.fn() };
  const brands = { findByPk: jest.fn() };
  const service = new BrandImagesService(images as any, brands as any);

  beforeEach(() => {
    jest.clearAllMocks();
    brands.findByPk.mockResolvedValue({ id: 7 });
    images.create.mockImplementation(async (value) => value);
  });

  it('activates a new image when isActive is omitted', async () => {
    await service.create(7, {
      imagePath: 'brands/image%20(1).jpg',
      imageType: 'gallery',
    });

    expect(images.create).toHaveBeenCalledWith(
      expect.objectContaining({ brandId: 7, isActive: true }),
    );
  });

  it('preserves an explicitly inactive image', async () => {
    await service.create(7, {
      imagePath: 'brands/image.jpg',
      imageType: 'gallery',
      isActive: false,
    });

    expect(images.create).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: false }),
    );
  });
});
