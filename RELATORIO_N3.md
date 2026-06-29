# Funcionalidade: Favoritos (Favorites)
O usuário pode salvar vídeos educativos sobre pets em uma lista de favoritos.
Regras de Negócio:
| Regra                   |               Descrição                                                                      |

| Favorito único          |     Um usuário só pode favoritar um vídeo uma vez — duplicatas são bloqueadas                |
| Campos obrigatórios     |     Para adicionar um favorito, userId e videoId são obrigatórios                            |
| Remoção flexível        |     Um favorito pode ser removido pelo seu ID ou pela combinação de userId + videoId         |
| Listagem ordenada       |     Um usuário pode listar todos os seus favoritos, ordenados do mais recente ao mais antigo |
| Verificação de favorito |     É possível verificar se um vídeo já está nos favoritos de um usuário                     |
| Contagem por vídeo      |     É possível contar quantos usuários favoritaram um determinado vídeo                      |

# 2- Como o TDD foi Aplicado (Ciclo Red-Green-Refactor)
 RED ( teste falha)
Primeiro, escrevemos o teste para a funcionalidade que ainda não existe.
jstest('deve adicionar favorito com sucesso quando dados são válidos', async () => {
    const result = await favoriteService.addFavorite({ userId: 1, videoId: 10 });
    expect(result).toHaveProperty('id');
});
Resultado: FALHA — o método addFavorite ainda não existe.
 GREEN (Codigo minimo para passar)
Depois, implementamos o código mínimo necessário para o teste passar.
jsasync addFavorite({ userId, videoId }) {
    return { id: 1, userId, videoId };
}
Resultado: o teste agora passa.
 REFACTOR (Melhorar  o código)
agora refatoração adicionando validações e regras de negócio.
jsasync addFavorite({ userId, videoId }) {
    // Validações
    if (!userId || !videoId) throw new Error('userId e videoId são obrigatórios');

    // Verificar duplicado.
    const exists = await this.favoriteModel.findOne({ where: { userId, videoId } });
    if (exists) throw new Error('Vídeo já está nos favoritos');

    // Criar favorito
    const favorite = await this.favoriteModel.create({ userId, videoId });
return favorite;
}
Resultado: código limpo, seguro e todos os testes passando.

# 3-  Explicação dos Testes
Testes Unitários
Teste 1 — Adicionar favorito com sucesso
jstest('1 deve adicionar favorito com sucesso quando dados são válidos', async () => {
    mockFavoriteModel.findOne.mockResolvedValue(null);
    mockFavoriteModel.create.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const result = await favoriteService.addFavorite({ userId: 1, videoId: 10 });

    expect(result).toHaveProperty('id', 1);
    expect(mockFavoriteModel.create).toHaveBeenCalledTimes(1);
});

O que verifica: se o service consegue adicionar um favorito quando os dados são válidos e o vídeo ainda não está na lista.
Mock utilizado: mockFavoriteModel.findOne retorna null (não existe); mockFavoriteModel.create retorna o objeto criado.
Asserção: toHaveProperty('id', 1) confirma a criação; toHaveBeenCalledTimes(1) confirma que o create foi chamado exatamente uma vez.


Teste 2 — Erro quando userId não é fornecido
jstest('2 deve lançar erro quando userId não é fornecido', async () => {
    await expect(favoriteService.addFavorite({ videoId: 10 }))
        .rejects
        .toThrow('userId e videoId são obrigatórios');

    expect(mockFavoriteModel.findOne).not.toHaveBeenCalled();
});

O que verifica: se o service bloqueia a operação quando o userId está ausente, sem nem consultar o banco.
Mock utilizado: mockFavoriteModel.findOne configurado como mock vazio para confirmar que não foi chamado.
Asserção: rejects.toThrow() confirma a mensagem de erro; not.toHaveBeenCalled() garante que nenhuma consulta ao banco foi feita antes da validação.


Teste 3 — Erro ao favoritar vídeo já favoritado
jstest('4 deve lançar erro quando vídeo já está nos favoritos', async () => {
    mockFavoriteModel.findOne.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    await expect(favoriteService.addFavorite({ userId: 1, videoId: 10 }))
        .rejects
        .toThrow('Vídeo já está nos favoritos');

    expect(mockFavoriteModel.create).not.toHaveBeenCalled();
});

O que verifica: a regra de negócio que impede duplicatas — se o vídeo já está nos favoritos, o service deve rejeitar a operação.
Mock utilizado: mockFavoriteModel.findOne retorna um registro existente, simulando uma duplicata.
Asserção: rejects.toThrow() confirma a mensagem de erro correta; not.toHaveBeenCalled() confirma que o create não foi executado.


Testes de Integração
Teste 1 — POST /favorites retorna 201
jstest('1 POST /favorites deve retornar 201 ao adicionar favorito com sucesso', async () => {
    mockFavorite.findOne.mockResolvedValue(null);
    mockFavorite.create.mockResolvedValue({ id: 1, userId: 1, videoId: 10 });

    const res = await request(app).post('/favorites').send({ userId: 1, videoId: 10 });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Adicionado aos favoritos');
    expect(res.body).toHaveProperty('favorite');
});

O que verifica: se a rota POST /favorites retorna o status HTTP 201 e o corpo correto ao adicionar com sucesso.
Mock utilizado: mockFavorite isola o banco de dados real, simulando o comportamento do model.
Asserção: toBe(201) verifica o status code; toHaveProperty() confirma a mensagem e o objeto favorite no corpo da resposta.


Teste 2 — DELETE /favorites/:id retorna 404
jstest('8 DELETE /favorites/:id deve retornar 404 quando favorito não existe', async () => {
    mockFavorite.destroy.mockResolvedValue(0);

    const res = await request(app).delete('/favorites/999');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message', 'Favorito não encontrado');
});

O que verifica: se a rota DELETE /favorites/:id retorna 404 quando o favorito não existe no banco.
Mock utilizado: mockFavorite.destroy retorna 0, simulando que nenhum registro foi deletado.
Asserção: toBe(404) verifica o status code de erro; toHaveProperty() confirma a mensagem informando que o favorito não foi encontrado.


# 4 Instruções para Rodar o Projeto e os Testes

Instalação
npm install 

Rodar os testes
npm test

# Rodar apenas os testes de favorites
npx vitest run src/favorites/__tests__/

# Rodar apenas os testes unitários
npx vitest run src/favorites/__tests__/favorite.service.test.js

# Rodar apenas os testes de integração
npx vitest run src/favorites/__tests__/favorite.integration.test.js