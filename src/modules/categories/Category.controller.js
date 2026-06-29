import { Category } from './Category.model.js';

// ========== LISTAR TODAS AS CATEGORIAS ==========
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['order', 'ASC'], ['name', 'ASC']]
    });
    
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar categorias", error: error.message });
  }
};

// ========== BUSCAR CATEGORIA POR ID ==========
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada" });
    }
    
    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar categoria", error: error.message });
  }
};

// ========== CRIAR NOVA CATEGORIA (SÓ ADMIN) ==========
export const createCategory = async (req, res) => {
  try {
    const { name, description, icon, color, order } = req.body;
    
    // Verifica se já existe categoria com esse nome
    const exists = await Category.findOne({ where: { name } });
    if (exists) {
      return res.status(400).json({ message: "Categoria já existe" });
    }
    
    const category = await Category.create({
      name,
      description,
      icon,
      color,
      order: order || 0
    });
    
    res.status(201).json(category);
    
  } catch (error) {
    res.status(400).json({ message: "Erro ao criar categoria", error: error.message });
  }
};

// ========== ATUALIZAR CATEGORIA (SÓ ADMIN) ==========
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada" });
    }
    
    await category.update(req.body);
    
    res.status(200).json(category);
  } catch (error) {
    res.status(400).json({ message: "Erro ao atualizar categoria", error: error.message });
  }
};

// ========== DELETAR CATEGORIA (SÓ ADMIN) ==========
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada" });
    }
    
    await category.destroy();
    
    res.status(200).json({ message: "Categoria deletada com sucesso" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao deletar categoria", error: error.message });
  }
};