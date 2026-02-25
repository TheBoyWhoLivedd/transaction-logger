import { Request, Response, RequestHandler } from 'express';
import { extractReceiptData } from '../ai/tools/extractReceiptData';
import { extractTranscriptionData } from '../ai/tools/extractTranscriptionData';
import { prisma } from '../app';
import { Category } from '@prisma/client';
import { LocalUploadResult } from 'src/services/s3Service';
import { HttpStatusCode } from '../helpers/error';
import OpenAI from 'openai';
import Logger from '../utils/logger';
const openai = new OpenAI();
import fs from 'fs';

type OperationType = 'image' | 'voice';

/**
 * Parses AI SDK errors and returns a user-friendly error message and appropriate status code
 */
const parseAIError = (error: Error, operationType: OperationType): { message: string; statusCode: HttpStatusCode } => {
  const errorMessage = error.message || '';
  const mediaType = operationType === 'image' ? 'image' : 'audio';

  // Handle quota/billing errors
  if (errorMessage.includes('exceeded your current quota') || errorMessage.includes('billing')) {
    return {
      message: 'AI service temporarily unavailable. Please try again later.',
      statusCode: HttpStatusCode.INTERNAL_SERVER,
    };
  }

  // Handle rate limiting
  if (errorMessage.includes('Rate limit') || errorMessage.includes('rate_limit')) {
    return {
      message: 'Too many requests. Please wait a moment and try again.',
      statusCode: HttpStatusCode.TOO_MANY_REQUESTS,
    };
  }

  // Handle invalid API key
  if (errorMessage.includes('Invalid API key') || errorMessage.includes('Unauthorized')) {
    return {
      message: 'AI service configuration error. Please contact support.',
      statusCode: HttpStatusCode.INTERNAL_SERVER,
    };
  }

  // Handle timeout errors
  if (errorMessage.includes('timeout') || errorMessage.includes('Timeout')) {
    return {
      message: `Request timed out. Please try again with a smaller ${mediaType} file.`,
      statusCode: HttpStatusCode.BAD_REQUEST,
    };
  }

  // Handle file read errors
  if (error.name === 'Error' && errorMessage.includes('ENOENT')) {
    return {
      message: 'Failed to read uploaded file. Please try uploading again.',
      statusCode: HttpStatusCode.BAD_REQUEST,
    };
  }

  // Default error
  return {
    message: `Failed to process ${mediaType}. Please try again.`,
    statusCode: HttpStatusCode.INTERNAL_SERVER,
  };
};

const extractImageData: RequestHandler = async (req: Request, res: Response) => {
  try {
    const images: LocalUploadResult[] = req.body.uploadedFiles;
    const userId = req.user?.id || '';
    Logger.info('Processing images for user', { userId });

    if (!images || images.length === 0) {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message: 'No images provided',
      });
      return;
    }

    const categories = await prisma.category.findMany({
      where: { userId: userId },
    });

    Logger.debug('Retrieved categories for user', { userId, categoryCount: categories.length });

    const formattedCategories: Pick<Category, 'id' | 'name'>[] =
      categories.length > 0
        ? categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))
        : [];

    const imageUrls = images.map((image) => image.path);
    const extractedData = await extractReceiptData(imageUrls, formattedCategories, userId);

    console.log('Tools called', extractedData.toolCalls);

    Logger.debug('Processed result from AI', {
      userId,
      hasToolCalls: extractedData?.toolCalls?.length > 0,
      toolResults: extractedData?.toolResults,
    });

    // Check if model returned a direct text response instead of using tools
    if (extractedData.text && (!extractedData.toolCalls || extractedData.toolCalls.length === 0)) {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message: extractedData.text,
        context: { errorType: 'INVALID_CONTENT', userId },
      });
      return;
    }

    // Check the tool results to determine if there was an error
    const errorResult =
      extractedData?.toolResults?.some((result) => result.toolName === 'reportError' && !result.result.success) &&
      extractedData?.toolResults?.every((result) => result.toolName === 'reportError');

    const errorToolResult = extractedData?.toolResults?.find((result) => result.toolName === 'reportError');
    if (errorResult && errorToolResult?.result && 'error' in errorToolResult.result) {
      const { type, message } = errorToolResult.result.error;
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message,
        context: { errorType: type, userId },
      });
      return;
    }

    // Check for successful transaction processing
    const transactionResult = extractedData?.toolResults?.find(
      (result) => result.toolName === 'extractAndSaveTransactionsData' && Array.isArray(result.result),
    );

    if (!transactionResult) {
      res.status(HttpStatusCode.INTERNAL_SERVER).json({
        status: 'error',
        statusCode: HttpStatusCode.INTERNAL_SERVER,
        message: 'Failed to process receipt data - no valid transactions found',
        context: { userId },
      });
      return;
    }

    res.status(201).json({
      status: 'success',
      message: 'Transactions created successfully',
      // data: transactionResult.result.data,
    });
  } catch (error) {
    console.log('error from controller', error);
    Logger.error('Failed to process images', { error, userId: req.user?.id, path: req.path });

    const { message, statusCode } = parseAIError(error as Error, 'image');

    res.status(statusCode).json({
      status: 'error',
      statusCode,
      message,
      context: { userId: req.user?.id },
    });
  }
};

const extractVoiceData: RequestHandler = async (req: Request, res: Response) => {
  try {
    const voice: LocalUploadResult[] = req.body.uploadedFiles;
    const userId = req.user?.id || '';
    Logger.info('Processing voice data for user', { userId });

    if (!voice || voice.length === 0) {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message: 'No voice file provided',
      });
      return;
    }

    const { text } = await openai.audio.transcriptions.create({
      file: fs.createReadStream(voice[0].path),
      model: 'whisper-1',
      language: 'en',
    });

    console.log('Transcribed text', text);

    Logger.debug('Voice transcription completed', { userId, textLength: text.length });

    const categories = await prisma.category.findMany({
      where: { userId: userId },
    });

    Logger.debug('Retrieved categories for user', { userId, categoryCount: categories.length });

    const formattedCategories: Pick<Category, 'id' | 'name'>[] =
      categories.length > 0
        ? categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))
        : [];

    const extractedData = await extractTranscriptionData(text, formattedCategories, userId);
    console.log('Tools called', extractedData.toolCalls);

    Logger.debug('Processed result from AI', {
      userId,
      hasToolCalls: extractedData?.toolCalls?.length > 0,
      toolResults: extractedData?.toolResults,
    });

    // Check if model returned a direct text response instead of using tools
    if (extractedData.text && (!extractedData.toolCalls || extractedData.toolCalls.length === 0)) {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message: extractedData.text,
        context: { errorType: 'INVALID_CONTENT', userId },
      });
      return;
    }

    // Check the tool results to determine if there was an error
    const errorResult =
      extractedData?.toolResults?.some((result) => result.toolName === 'reportError' && !result.result.success) &&
      extractedData?.toolResults?.every((result) => result.toolName === 'reportError');

    const errorToolResult = extractedData?.toolResults?.find((result) => result.toolName === 'reportError');
    // console.log('errorToolResult', errorToolResult);
    if (errorResult && errorToolResult?.result && 'error' in errorToolResult.result) {
      const { text } = errorToolResult.result;
      const { type, message } = errorToolResult.result.error;
      const formattedMessage = `${message}. Transcribed text: "${text}"`;
      res.status(HttpStatusCode.BAD_REQUEST).json({
        status: 'error',
        statusCode: HttpStatusCode.BAD_REQUEST,
        message: formattedMessage,
        context: { errorType: type, userId, transcribedText: text },
      });
      return;
    }

    // Check for successful transaction processing
    const transactionResult = extractedData?.toolResults?.find(
      (result) => result.toolName === 'extractAndSaveTransactionData' && Array.isArray(result.result),
    );

    if (!transactionResult) {
      res.status(HttpStatusCode.INTERNAL_SERVER).json({
        status: 'error',
        statusCode: HttpStatusCode.INTERNAL_SERVER,
        message: 'Failed to process transcription data - no valid transactions found',
        context: { userId },
      });
      return;
    }

    res.status(201).json({
      status: 'success',
      message: 'Transactions created successfully',
      // data: transactionResult.result.data,
    });
  } catch (error) {
    Logger.error('Failed to process audio', { error, userId: req.user?.id, path: req.path });

    const { message, statusCode } = parseAIError(error as Error, 'voice');

    res.status(statusCode).json({
      status: 'error',
      statusCode,
      message,
      context: { userId: req.user?.id },
    });
  }
};

export { extractImageData, extractVoiceData };
