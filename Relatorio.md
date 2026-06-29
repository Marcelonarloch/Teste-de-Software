## 1. Funcionalidade Escolhida e Regras de Negócio

### Funcionalidade: **Cadastro de Usuário (createUser)**

O usuário fornece nome, e-mail e senha para criar uma conta no sistema Petflix.

   ### Regras de Negócio:

| Regra                  |              Descrição 

| Campos obrigatórios    |    Nome, e-mail e senha são obrigatórios |
| Tamanho da senha       |    Senha deve ter no mínimo 6 caracteres |
| Formato do e-mail      |    E-mail deve conter o caractere "@" |
| E-mail único           |    Não pode existir dois usuários com o mesmo e-mail |
| Hash da senha          |    A senha é armazenada com hash (bcrypt) por segurança |
| Segurança              |    A senha NÃO pode ser retornada na resposta |

## 2. Como o TDD foi Aplicado (Ciclo Red-Green-Refactor)

###  RED (Escrever o teste que falha)
Primeiro, escrevemos um teste para a funcionalidade que ainda  não existe.
exemplo:

test('deve criar um usuário com sucesso', async () => {
    const result = await userService.createUser(userData);
    expect(result).toHaveProperty('id');
});
Resultado: FALHA - O método createUser não existe.

GREEN (Código mínimo para passar)
Depois, implementamos o código mínimo nnecessário para o teste passar.


async createUser(userData) {
    return { id: 1, name: userData.name };
}
Resultado:  O teste agora passa.

 REFACTOR (Melhorar o código)
Por fim, refatoramos adicionando validações, regras de negócio e segurança.


async createUser(userData) {
    // Validações
    if (!name || !email || !password) throw new Error('...');
    if (password.length < 6) throw new Error('...');
    if (!email.includes('@')) throw new Error('...');
    
    // Verificar e-mail duplicado
    const existingUser = await this.userModel.findByEmail(email);
    if (existingUser) throw new Error('Email já cadastrado');
    
    // Hash da senha e criar usuário
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await this.userModel.create({...});
    
    // Retornar sem a senha
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
}
Resultado: Código limpo, seguro e todos os testes passando.

## Exemplos de Testes Unitários

### Teste 1 - Criação de usuário com sucesso


test('1 deve criar um usuário com sucesso quando dados são válidos', async () => {
    const userData = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'senha123'
    };

    const result = await userService.createUser(userData);

    expect(result).toHaveProperty('id', 1);
    expect(result).toHaveProperty('name', 'João Silva');
    expect(result).not.toHaveProperty('password');
});


**O que este teste verifica:**

Este teste verifica se o sistema consegue criar um usuário quando todos os dados informados são válidos. Também valida se o usuário criado recebe um ID e se a senha não é retornada na resposta, garantindo maior segurança.

---

### Teste 2 - E-mail já cadastrado


test('7 deve lançar erro quando o email já está cadastrado', async () => {
    mockUserModel.findByEmail.mockResolvedValue({
        id: 1,
        email: 'joao@email.com'
    });

    await expect(
        userService.createUser({
            name: 'João Silva',
            email: 'joao@email.com',
            password: 'senha123'
        })
    ).rejects.toThrow('Email já cadastrado');
});


**O que este teste verifica:**

Este teste valida uma regra de negócio importante do sistema: não permitir dois usuários com o mesmo e-mail. Quando o mock simula que já existe um usuário cadastrado, o Service deve lançar uma exceção informando que o e-mail já está em uso.

---

### Teste 3 - Buscar usuário por ID


test('9 deve retornar usuário quando ID é válido', async () => {
    const mockUser = {
        id: 1,
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'hashed_password'
    };

    mockUserModel.findById.mockResolvedValue(mockUser);

    const result = await userService.getUserById(1);

    expect(result).toHaveProperty('id', 1);
    expect(result).not.toHaveProperty('password');
});


**O que este teste verifica:**

Este teste garante que o sistema consegue localizar um usuário utilizando seu ID. Além disso, verifica se a senha não é retornada para o cliente, protegendo informações sensíveis dos usuários.


## + 5 testes##
test('12 deve deletar usuário com sucesso', async () => {
    mockUserModel.findById.mockResolvedValue({ id: 1, name: 'João' });
    mockUserModel.delete.mockResolvedValue(true);

    const result = await userService.deleteUser(1);

    expect(mockUserModel.delete).toHaveBeenCalledWith(1);
    expect(result).toHaveProperty('success', true);
});
O que verifica:

✅ Se o usuário existe no banco (mock retorna usuário)

✅ Se a função delete é chamada com o ID correto

✅ Se o retorno indica sucesso (success: true)

Regra de negócio: Usuário pode ser removido do sistema.

TESTE 13: Erro ao deletar usuário inexistente

test('13 deve lançar erro ao deletar usuário inexistente', async () => {
    mockUserModel.findById.mockResolvedValue(null);

    await expect(userService.deleteUser(999))
        .rejects
        .toThrow('Usuário não encontrado');
});
O que verifica:

✅ Se o usuário NÃO existe no banco (mock retorna null)

✅ Se o sistema lança um erro

✅ Se a mensagem de erro é correta

Regra de negócio: Não é possível deletar um usuário que não existe.

TESTE 14: Erro ao buscar usuário por ID inexistente

test('14 deve lançar erro quando usuário não é encontrado pelo ID', async () => {
    mockUserModel.findById.mockResolvedValue(null);

    await expect(userService.getUserById(999))
        .rejects
        .toThrow('Usuário não encontrado');
});
O que verifica:

✅ Se o ID informado não existe no banco

✅ Se o sistema lança um erro

✅ Se a mensagem de erro é clara

Regra de negócio: Buscar usuário com ID inválido deve retornar erro.

TESTE 15: Retornar lista vazia quando não há usuários

test('15 deve retornar lista vazia quando não existirem usuários cadastrados', async () => {
    mockUserModel.findAll.mockResolvedValue([]);

    const result = await userService.getAllUsers();

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
});
O que verifica:

✅ Se o banco retorna array vazio

✅ Se a função retorna array vazio

✅ Se o tamanho da lista é 0

Regra de negócio: Sistema deve lidar corretamente com lista vazia.

TESTE 16: Verificar se o hash da senha foi gerado

test('16 deve verificar se o hash da senha foi gerado', async () => {
    const userData = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'senha123'
    };

    mockUserModel.findByEmail.mockResolvedValue(null);
    mockUserModel.create.mockResolvedValue({
        id: 1,
        ...userData,
        password: 'hashed_password_mock'
    });

    await userService.createUser(userData);

    expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
});
O que verifica:

✅ Se a função bcrypt.hash foi chamada

✅ Se a senha original foi passada para o hash

✅ Se o salt (10) foi usado corretamente

Regra de negócio: Senha nunca é armazenada em texto puro (segurança).

TESTE 17: Verificar chamada do findByEmail ao criar usuário

test('17 deve chamar findByEmail ao criar usuário', async () => {
    const userData = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: 'senha123'
    };

    mockUserModel.findByEmail.mockResolvedValue(null);
    mockUserModel.create.mockResolvedValue({
        id: 1,
        ...userData,
        password: 'hashed_password_mock'
    });

    await userService.createUser(userData);

    expect(mockUserModel.findByEmail).toHaveBeenCalledWith('joao@email.com');
});
O que verifica:

✅ Se o sistema verifica email duplicado antes de criar

✅ Se o método findByEmail é chamado com o email correto

✅ Se a verificação acontece antes da criação

Regra de negócio: Verificar email duplicado é obrigatório antes de cadastrar.

TESTE 18: Retornar usuários sem a propriedade password

test('18 deve retornar usuários sem a propriedade password', async () => {
    mockUserModel.findAll.mockResolvedValue([
        {
            id: 1,
            name: 'João',
            email: 'joao@email.com',
            password: 'hash123'
        }
    ]);

    const result = await userService.getAllUsers();

    expect(result[0]).not.toHaveProperty('password');
});
O que verifica:

✅ Se os usuários retornados NÃO contêm a senha

✅ Se a senha é removida da resposta

✅ Se a segurança dos dados é respeitada

Regra de negócio: Senha nunca é exposta nas respostas da API (segurança).

