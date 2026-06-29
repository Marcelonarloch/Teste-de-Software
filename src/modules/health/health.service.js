export const getHealth = () => ({
  status: 'OK',
  message: 'petflix  está saudável e pronto para o TDD !',
  timestamp: new Date().toISOString(),
  version: '1.0.0'
});