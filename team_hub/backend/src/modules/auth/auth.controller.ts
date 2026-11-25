import type { Request, Response } from 'express';
import { apiSuccess } from '../../shared/http/api-response.js';
import { HttpStatus } from '../../shared/constants/http-status.js';
import type { AuthService } from './auth.service.js';
import type {
  LoginInput,
  MfaLoginInput,
  ChangePasswordInput,
  MfaEnableInput,
  MfaDisableInput,
  EmailConfirmInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from './auth.schemas.js';

function requestMeta(req: Request): { ip?: string; userAgent?: string } {
  return {
    ip: req.ip,
    userAgent: req.get('user-agent')?.slice(0, 255),
  };
}

export function createAuthController(service: AuthService) {
  async function login(req: Request, res: Response) {
    const body = req.body as LoginInput;
    const result = await service.login(body.email, body.password, requestMeta(req));
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function verifyMfa(req: Request, res: Response) {
    const body = req.body as MfaLoginInput;
    const result = await service.verifyMfa(body.mfaToken, body.code, requestMeta(req));
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function me(req: Request, res: Response) {
    const user = await service.me(res.locals.auth!);
    res.status(HttpStatus.OK).json(apiSuccess({ user }));
  }

  async function changePassword(req: Request, res: Response) {
    const body = req.body as ChangePasswordInput;
    const result = await service.changePassword(
      res.locals.auth!,
      body.currentPassword,
      body.newPassword,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function setupMfa(_req: Request, res: Response) {
    const result = await service.setupMfa(res.locals.auth!);
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function enableMfa(req: Request, res: Response) {
    const body = req.body as MfaEnableInput;
    const result = await service.enableMfa(
      res.locals.auth!,
      body.code,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function disableMfa(req: Request, res: Response) {
    const body = req.body as MfaDisableInput;
    const result = await service.disableMfa(
      res.locals.auth!,
      body.currentPassword,
      body.code,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function confirmEmail(req: Request, res: Response) {
    const body = req.body as EmailConfirmInput;
    const user = await service.confirmEmail(
      res.locals.auth!,
      body.token,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess({ user }));
  }

  async function forgotPassword(req: Request, res: Response) {
    const body = req.body as ForgotPasswordInput;
    const result = await service.requestPasswordReset(body.email, requestMeta(req));
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function resetPassword(req: Request, res: Response) {
    const body = req.body as ResetPasswordInput;
    const result = await service.resetPassword(
      body.token,
      body.newPassword,
      requestMeta(req),
    );
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function logout(_req: Request, res: Response) {
    const result = service.logout();
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  async function logoutAll(req: Request, res: Response) {
    const result = await service.logoutAllDevices(res.locals.auth!, requestMeta(req));
    res.status(HttpStatus.OK).json(apiSuccess(result));
  }

  return {
    login,
    verifyMfa,
    me,
    changePassword,
    setupMfa,
    enableMfa,
    disableMfa,
    confirmEmail,
    forgotPassword,
    resetPassword,
    logout,
    logoutAll,
  };
}