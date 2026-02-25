import express from 'express';
// import logger from '../utils/logger';
import { healthCheck } from '../handlers/healthcheck';

const testRouter = express.Router();

/* GET home page. */
testRouter.get('/', healthCheck);

export default testRouter;
