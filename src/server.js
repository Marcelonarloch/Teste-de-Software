import 'dotenv/config';
import app from './app.js';
import { sequelize } from './config/database.js';  

const PORT = process.env.PORT || 3000;

sequelize.sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Petflix rodando em http://localhost:${PORT}`);
      console.log(`✅ Banco conectado!`);
    });
  })
  .catch(err => {
    console.error('❌ Erro ao conectar banco:', err);
  });