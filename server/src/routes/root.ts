import express from 'express';
const rootRouter = express.Router();
import path from 'path';

rootRouter.get('^/$|/index(.html)?', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'views', 'index.html'));
});

export default rootRouter;
