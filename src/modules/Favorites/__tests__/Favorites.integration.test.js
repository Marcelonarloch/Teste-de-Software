import { describe, test, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';

// ========== MOCK DO MODEL (vi.mock) ==========
const mockFavorite = {
  findOne: vi.fn(),
  create: vi.fn(),
  findAll: vi.fn(),
  destroy: vi.fn(),
  count: vi.fn()
};

// ========== APP EXPRESS ==========
const app = express();
app.use(express.json());

app.post('/favorites', async (req, res) => {
  try {
    const { userId, videoId } = req.body;
    if (!userId || !videoId) {
      return res.status(400).json({ message: 'userId e videoId são obrigatórios' });
    }
    const exists = await mockFavorite.findOne({ where: { userId, videoId } });
    if (exists) {
      return res.status(400).json({ message: 'Vídeo já está nos favoritos' });
    }
    const favorite = await mockFavorite.create({ userId, videoId });
    res.status(201).json({ message: 'Adicionado aos favoritos', favorite });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao adicionar favorito', error: error.message });
  }
});

app.get('/favorites/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const favorites = await mockFavorite.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
    res.status(200).json(favorites);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar favoritos', error: error.message });
  }
});

app.delete('/favorites/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await mockFavorite.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Favorito não encontrado' });
    res.status(200).json({ message: 'Removido dos favoritos' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover favorito', error: error.message });
  }
});

app.delete('/favorites', async (req, res) => {
  try {
    const { userId, videoId } = req.body;
    const deleted = await mockFavorite.destroy({ where: { userId, videoId } });
    if (!deleted) return res.status(404).json({ message: 'Favorito não encontrado' });
    res.status(200).json({ message: 'Removido dos favoritos' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover favorito', error: error.message });
  }
});

app.get('/favorites/check/:userId/:videoId', async (req, res) => {
  try {
    const { userId, videoId } = req.params;
    const favorite = await mockFavorite.findOne({ where: { userId, videoId } });
    res.status(200).json({ isFavorite: !!favorite });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao verificar favorito', error: error.message });
  }
});

app.get('/favorites/count/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    const count = await mockFavorite.count({ where: { videoId } });
    res.status(200).json({ videoId, favorites: count });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao contar favoritos', error: error.message });
  }
});

// ========== TESTES DE INTEGRAÇÃO ==========
describe('Favorites - Testes de Integração', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // TESTE 1: POST 201 sucesso
  test('1 POST /favorites deve retornar 201 ao adicionar favorito com sucesso', async () => {
    mockFavorite.findOne.mockResolvedValue(null);
    mockFavorite.create.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const res = await request(app).post('/favorites').send({ userId: 1, videoId: 10 });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Adicionado aos favoritos');
    expect(res.body).toHaveProperty('favorite');
  });

  // TESTE 2: POST 400 já favoritado
  test('2 POST /favorites deve retornar 400 quando vídeo já está nos favoritos', async () => {
    mockFavorite.findOne.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const res = await request(app).post('/favorites').send({ userId: 1, videoId: 10 });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message', 'Vídeo já está nos favoritos');
  });

  // TESTE 3: POST 400 sem userId
  test('3 POST /favorites deve retornar 400 quando userId não é fornecido', async () => {
    const res = await request(app).post('/favorites').send({ videoId: 10 });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message', 'userId e videoId são obrigatórios');
  });

  // TESTE 4: POST 500 erro interno
  test('4 POST /favorites deve retornar 500 em erro interno', async () => {
    mockFavorite.findOne.mockResolvedValue(null);
    mockFavorite.create.mockRejectedValue(new Error('Erro de banco'));

    const res = await request(app).post('/favorites').send({ userId: 1, videoId: 10 });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message', 'Erro ao adicionar favorito');
  });

  // TESTE 5: GET 200 lista com favoritos
  test('5 GET /favorites/user/:userId deve retornar 200 com lista de favoritos', async () => {
    mockFavorite.findAll.mockResolvedValue([
      { id: 1, userId: 1, videoId: 10 },
      { id: 2, userId: 1, videoId: 20 }
    ]);

    const res = await request(app).get('/favorites/user/1');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toHaveProperty('videoId', 10);
  });

  // TESTE 6: GET 200 lista vazia
  test('6 GET /favorites/user/:userId deve retornar 200 com lista vazia', async () => {
    mockFavorite.findAll.mockResolvedValue([]);

    const res = await request(app).get('/favorites/user/99');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  // TESTE 7: DELETE 200 remover por id
  test('7 DELETE /favorites/:id deve retornar 200 ao remover com sucesso', async () => {
    mockFavorite.destroy.mockResolvedValue(1);

    const res = await request(app).delete('/favorites/1');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Removido dos favoritos');
  });

  // TESTE 8: DELETE 404 não encontrado
  test('8 DELETE /favorites/:id deve retornar 404 quando favorito não existe', async () => {
    mockFavorite.destroy.mockResolvedValue(0);

    const res = await request(app).delete('/favorites/999');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Favorito não encontrado');
  });

  // TESTE 9: DELETE 200 remover por userId e videoId
  test('9 DELETE /favorites deve retornar 200 ao remover por userId e videoId', async () => {
    mockFavorite.destroy.mockResolvedValue(1);

    const res = await request(app).delete('/favorites').send({ userId: 1, videoId: 10 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Removido dos favoritos');
  });

  // TESTE 10: DELETE 404 remover por video não encontrado
  test('10 DELETE /favorites deve retornar 404 quando favorito não existe', async () => {
    mockFavorite.destroy.mockResolvedValue(0);

    const res = await request(app).delete('/favorites').send({ userId: 1, videoId: 99 });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Favorito não encontrado');
  });

  // TESTE 11: GET check isFavorite true
  test('11 GET /favorites/check/:userId/:videoId deve retornar isFavorite true', async () => {
    mockFavorite.findOne.mockResolvedValue({ id: 1 });

    const res = await request(app).get('/favorites/check/1/10');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('isFavorite', true);
    expect(res.body.isFavorite).toBe(true);
  });

  // TESTE 12: GET check isFavorite false
  test('12 GET /favorites/check/:userId/:videoId deve retornar isFavorite false', async () => {
    mockFavorite.findOne.mockResolvedValue(null);

    const res = await request(app).get('/favorites/check/1/99');

    expect(res.status).toBe(200);
    expect(res.body.isFavorite).toBe(false);
  });

  // TESTE 13: GET count favoritos
  test('13 GET /favorites/count/:videoId deve retornar contagem de favoritos', async () => {
    mockFavorite.count.mockResolvedValue(7);

    const res = await request(app).get('/favorites/count/10');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('favorites', 7);
    expect(res.body).toHaveProperty('videoId');
  });

  // TESTE 14: GET count 500 erro interno
  test('14 GET /favorites/count/:videoId deve retornar 500 em erro interno', async () => {
    mockFavorite.count.mockRejectedValue(new Error('Erro ao contar'));

    const res = await request(app).get('/favorites/count/10');

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message', 'Erro ao contar favoritos');
  });
});