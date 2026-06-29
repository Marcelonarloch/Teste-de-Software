class FavoriteService {
  constructor(favoriteModel) {
    this.favoriteModel = favoriteModel;
  }

  async addFavorite({ userId, videoId }) {
    if (!userId || !videoId) {
      throw new Error('userId e videoId são obrigatórios');
    }

    const exists = await this.favoriteModel.findOne({ where: { userId, videoId } });
    if (exists) {
      throw new Error('Vídeo já está nos favoritos');
    }

    const favorite = await this.favoriteModel.create({ userId, videoId });
    return favorite;
  }

  async getFavorites(userId) {
    if (!userId) {
      throw new Error('userId é obrigatório');
    }
    return await this.favoriteModel.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
  }

  async removeFavorite(id) {
    if (!id) {
      throw new Error('ID é obrigatório');
    }
    const deleted = await this.favoriteModel.destroy({ where: { id } });
    if (!deleted) throw new Error('Favorito não encontrado');
    return { success: true, message: 'Removido dos favoritos' };
  }

  async removeFavoriteByVideo({ userId, videoId }) {
    if (!userId || !videoId) {
      throw new Error('userId e videoId são obrigatórios');
    }
    const deleted = await this.favoriteModel.destroy({ where: { userId, videoId } });
    if (!deleted) throw new Error('Favorito não encontrado');
    return { success: true, message: 'Removido dos favoritos' };
  }

  async isFavorite(userId, videoId) {
    if (!userId || !videoId) {
      throw new Error('userId e videoId são obrigatórios');
    }
    const favorite = await this.favoriteModel.findOne({ where: { userId, videoId } });
    return { isFavorite: !!favorite };
  }

  async countFavorites(videoId) {
    if (!videoId) {
      throw new Error('videoId é obrigatório');
    }
    const count = await this.favoriteModel.count({ where: { videoId } });
    return { videoId, favorites: count };
  }
}

export default FavoriteService;