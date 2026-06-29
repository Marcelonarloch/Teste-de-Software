import { getHealth } from './health.service.js';

export const checkHealth = (req, res) => {
  const healthData = getHealth();
  res.status(200).json(healthData);
};