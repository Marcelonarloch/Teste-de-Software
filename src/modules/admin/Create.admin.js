// src/modules/admin/createAdmin.js
import { sequelize } from '../../config/database.js';
import { User } from '../user/User.model.js';

const createAdmin = async () => {
  await sequelize.authenticate();
  await sequelize.sync();

  const email = process.env.ADMIN_EMAIL || 'admin@admin.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = 'Administrador';

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    console.log('⚠️  Admin já existe!');
    process.exit(0);
  }

  await User.create({
    name,
    email,
    password,
    role: 'admin',
  });

  console.log('✅ Admin criado com sucesso!');
  console.log(`   Email: ${email}`);
  console.log(`   Senha: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  process.exit(0);
};

createAdmin().catch((err) => {
  console.error('❌ Erro ao criar!', err.message);
  process.exit(1);
});