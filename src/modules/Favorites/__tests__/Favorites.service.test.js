import { describe, test, expect, beforeEach, vi } from 'vitest';
import FavoriteService from '../Favorites.service.js';

// ========== MOCK DO FavoriteModel ==========
const mockFavoriteModel = {
  findOne: vi.fn(),
  create: vi.fn(),
  findAll: vi.fn(),
  destroy: vi.fn(),
  count: vi.fn()
};

describe('FavoriteService - Testes Unitários', () => {
  let favoriteService;

  beforeEach(() => {
    vi.clearAllMocks();
    favoriteService = new FavoriteService(mockFavoriteModel);
  });

  // TESTE 1: SUCESSO - adicionar favorito
  test('1 deve adicionar favorito com sucesso quando dados são válidos', async () => {
    mockFavoriteModel.findOne.mockResolvedValue(null);
    mockFavoriteModel.create.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const result = await favoriteService.addFavorite({ userId: 1, videoId: 10 });

    expect(result).toHaveProperty('id', 1);
    expect(mockFavoriteModel.create).toHaveBeenCalledTimes(1);
  });

  // TESTE 2: FALHA - sem userId
  test('2 deve lançar erro quando userId não é fornecido', async () => {
    await expect(favoriteService.addFavorite({ videoId: 10 }))
      .rejects
      .toThrow('userId e videoId são obrigatórios');

    expect(mockFavoriteModel.findOne).not.toHaveBeenCalled();
  });

  // TESTE 3: FALHA - sem videoId
  test('3 deve lançar erro quando videoId não é fornecido', async () => {
    await expect(favoriteService.addFavorite({ userId: 1 }))
      .rejects
      .toThrow('userId e videoId são obrigatórios');

    expect(mockFavoriteModel.create).not.toHaveBeenCalled();
  });

  // TESTE 4: FALHA - já favoritado
  test('4 deve lançar erro quando vídeo já está nos favoritos', async () => {
    mockFavoriteModel.findOne.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    await expect(favoriteService.addFavorite({ userId: 1, videoId: 10 }))
      .rejects
      .toThrow('Vídeo já está nos favoritos');

    expect(mockFavoriteModel.create).not.toHaveBeenCalled();
  });

  // TESTE 5: SUCESSO - listar favoritos
  test('5 deve retornar lista de favoritos do usuário', async () => {
    mockFavoriteModel.findAll.mockResolvedValue([
      { id: 1, userId: 1, videoId: 10 },
      { id: 2, userId: 1, videoId: 20 }
    ]);

    const result = await favoriteService.getFavorites(1);

    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty('videoId', 10);
  });

  // TESTE 6: SUCESSO - lista vazia
  test('6 deve retornar lista vazia quando usuário não tem favoritos', async () => {
    mockFavoriteModel.findAll.mockResolvedValue([]);

    const result = await favoriteService.getFavorites(1);

    expect(result).toEqual([]);
  });

  // TESTE 7: FALHA - userId ausente em getFavorites
  test('7 deve lançar erro quando userId não é fornecido em getFavorites', async () => {
    await expect(favoriteService.getFavorites())
      .rejects
      .toThrow('userId é obrigatório');
  });

  // TESTE 8: SUCESSO - remover favorito
  test('8 deve remover favorito com sucesso pelo ID', async () => {
    mockFavoriteModel.destroy.mockResolvedValue(1);

    const result = await favoriteService.removeFavorite(1);

    expect(result).toHaveProperty('success', true);
    expect(mockFavoriteModel.destroy).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  // TESTE 9: FALHA - favorito não encontrado
  test('9 deve lançar erro quando favorito não existe ao remover', async () => {
    mockFavoriteModel.destroy.mockResolvedValue(0);

    await expect(favoriteService.removeFavorite(999))
      .rejects
      .toThrow('Favorito não encontrado');
  });

  // TESTE 10: SUCESSO - verificar se é favorito
  test('10 deve retornar isFavorite true quando vídeo está nos favoritos', async () => {
    mockFavoriteModel.findOne.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const result = await favoriteService.isFavorite(1, 10);

    expect(result).toHaveProperty('isFavorite', true);
    expect(result.isFavorite).toBe(true);
  });
});