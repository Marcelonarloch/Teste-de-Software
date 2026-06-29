import { describe, test, expect, beforeEach, vi } from 'vitest';

const mockCategoryModel = {
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
    destroy: vi.fn()
};

class CategoryService {
    constructor(categoryModel) {
        this.categoryModel = categoryModel;
    }

    async getAllCategories() {
        return await this.categoryModel.findAll();
    }

    async getCategoryById(id) {
        if (!id) throw new Error('ID é obrigatório');
        const category = await this.categoryModel.findByPk(id);
        if (!category) throw new Error('Categoria não encontrada');
        return category;
    }

    async createCategory(name) {
        if (!name) throw new Error('Nome é obrigatório');
        return await this.categoryModel.create({ name });
    }

    async deleteCategory(id) {
        if (!id) throw new Error('ID é obrigatório');
        const category = await this.categoryModel.findByPk(id);
        if (!category) throw new Error('Categoria não encontrada');
        await this.categoryModel.destroy({ where: { id } });
        return { success: true };
    }
}

describe('CategoryService', () => {
    let categoryService;

    beforeEach(() => {
        vi.clearAllMocks();
        categoryService = new CategoryService(mockCategoryModel);
    });

    test('1 deve listar todas as categorias', async () => {
        mockCategoryModel.findAll.mockResolvedValue([{ id: 1, name: 'Cães' }]);
        const result = await categoryService.getAllCategories();
        expect(result).toHaveLength(1);
    });

    test('2 deve criar categoria com sucesso', async () => {
        mockCategoryModel.create.mockResolvedValue({ id: 1, name: 'Gatos' });
        const result = await categoryService.createCategory('Gatos');
        expect(result).toHaveProperty('name', 'Gatos');
    });

    test('3 deve lançar erro ao criar categoria sem nome', async () => {
        await expect(categoryService.createCategory()).rejects.toThrow('Nome é obrigatório');
    });

    test('4 deve deletar categoria com sucesso', async () => {
        mockCategoryModel.findByPk.mockResolvedValue({ id: 1, name: 'Teste' });
        const result = await categoryService.deleteCategory(1);
        expect(result).toHaveProperty('success', true);
    });
});