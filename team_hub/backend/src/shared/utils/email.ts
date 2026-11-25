import nodemailer from 'nodemailer';
import { getEnv, isTest } from '../../config/env.js';
import { getLogger } from './logger.js';

/**
 * Outbound transactional email for the admin system (initial passwords,
 * password reset links, email-change confirmations).
 *
 * Modes:
 *  - SMTP configured  -> emails are delivered via nodemailer and one-time
 *    tokens are NOT returned in API responses.
 *  - SMTP unconfigured (dev/offline) -> sends are skipped with a warning and
 *    one-time tokens are returned in API responses instead so flows stay
 *    usable without a mail server.
 *  - test mode -> every send is recorded in an in-memory delivery log for
 *    assertions and never touches the network.
 *
 * Email failures never throw into the primary account operation (matching
 * the audit logger's failure-isolation philosophy); callers catch and log.
 */
export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SentEmail extends EmailMessage {
  at: string;
}

export interface EmailService {
  isOperational(): boolean;
  send(message: EmailMessage): Promise<void>;
}

/** Minimal shape of an SMTP transporter so tests can inject fakes. */
export interface SendMailLike {
  sendMail(
    options: nodemailer.SendMailOptions,
  ): Promise<unknown>;
}

export interface EmailServiceOptions {
  transporter?: SendMailLike;
  /** Override whether SMTP is considered configured (defaults to env). */
  configured?: boolean;
  /** Override test-mode short-circuit (defaults to NODE_ENV === 'test'). */
  testMode?: boolean;
  /** Override isOperational() result (defaults to configured || testMode). */
  operational?: boolean;
}

const delivered: SentEmail[] = [];

/** Emails recorded by the service (used by tests and for observability). */
export function getDeliveredEmails(): readonly SentEmail[] {
  return delivered;
}

/** Clears the in-memory delivery log (used between tests). */
export function resetDeliveredEmails(): void {
  delivered.length = 0;
}

export function createEmailService(options: EmailServiceOptions = {}): EmailService {
  const env = getEnv();
  const logger = getLogger();
  const configured = options.configured ?? Boolean(
    env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS,
  );
  const testMode = options.testMode ?? isTest();
  const operational = options.operational ?? (configured || testMode);

  let transporter: SendMailLike | null = options.transporter ?? null;
  if (!transporter && configured) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }

  return {
    isOperational: () => operational,

    async send(message: EmailMessage): Promise<void> {
      delivered.push({ ...message, at: new Date().toISOString() });

      // Tests: record only, never hit the network.
      if (testMode) {
        return;
      }

      // Offline/dev fallback: no SMTP configured, skip delivery but keep the
      // flow functional (one-time tokens are returned by the API instead).
      if (!configured) {
        logger.warn(
          { to: message.to, subject: message.subject },
          'Email not sent: SMTP is not configured. Returning one-time tokens in API responses instead.',
        );
        return;
      }

      if (!transporter) {
        throw new Error('Email transport is not available.');
      }

      await transporter.sendMail({
        from: {
          name: env.EMAIL_FROM_NAME,
          address: env.EMAIL_FROM ?? env.SMTP_USER!,
        },
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
    },
  };
}

/**
 * Builds the emailed reset link. `email` is included so the reset page can
 * prefill the address; the token itself is validated server-side.
 */
export function buildPasswordResetLink(token: string, email: string): string {
  const base = getEnv().EMAIL_LINK_BASE_URL.replace(/\/$/, '');
  const qs = new URLSearchParams({
    token,
    email,
  });
  return `${base}/admin/reset-password?${qs.toString()}`;
}

/** Builds the emailed email-change confirmation link. */
export function buildEmailConfirmLink(token: string): string {
  const base = getEnv().EMAIL_LINK_BASE_URL.replace(/\/$/, '');
  const qs = new URLSearchParams({ token });
  return `${base}/admin/confirm-email?${qs.toString()}`;
}

/** Initial-credential email for a newly created or password-reset admin. */
export function buildInitialPasswordEmail(
  to: string,
  name: string,
  initialPassword: string,
): EmailMessage {
  const text = [
    `Hello ${name},`,
    '',
    `An administrator account has been created for you on BM TeamHub (${to}).`,
    '',
    `Your one-time initial password is: ${initialPassword}`,
    '',
    'Sign in at the admin console and change this password on your first',
    'login. It will not be shown again.',
    '',
    'If you did not expect this email, please ignore it.',
  ].join('\n');

  return {
    to,
    subject: 'Your BM TeamHub administrator account',
    text,
    html: text.split('\n').map((line) => `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join(''),
  };
}

/** Password reset email with a time-limited, single-use link. */
export function buildPasswordResetEmail(
  to: string,
  name: string,
  link: string,
): EmailMessage {
  const text = [
    `Hello ${name},`,
    '',
    'We received a request to reset the password for your BM TeamHub',
    'administrator account.',
    '',
    `Reset your password here (valid for 1 hour, single use): ${link}`,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  return {
    to,
    subject: 'Reset your BM TeamHub password',
    text,
    html: `<p>Hello ${name.replace(/&/g, '&amp;').replace(/</g, '&lt;')},</p><p>We received a request to reset the password for your BM TeamHub administrator account.</p><p><a href="${link}">Reset your password</a></p><p>This link is valid for 1 hour and can only be used once. If you did not request this, you can safely ignore this email.</p>`,
  };
}

/** "Password changed" security notification (no password content). */
export function buildPasswordChangedEmail(
  to: string,
  name: string,
  meta: { ip?: string; userAgent?: string } = {},
): EmailMessage {
  const lines = [
    `Hello ${name},`,
    '',
    'The password for your BM TeamHub administrator account was just changed.',
    '',
    `Account: ${to}`,
  ];
  if (meta.ip) {
    lines.push(`IP address: ${meta.ip}`);
  }
  if (meta.userAgent) {
    lines.push(`Browser / device: ${meta.userAgent}`);
  }
  lines.push(
    '',
    'If this was you, no further action is needed.',
    'If you did not make this change, reset your password immediately and contact',
    'an administrator.',
  );
  const text = lines.join('\n');

  return {
    to,
    subject: 'Your BM TeamHub password was changed',
    text,
    html: `<p>Hello ${name.replace(/&/g, '&amp;').replace(/</g, '&lt;')},</p><p>The password for your BM TeamHub administrator account was just changed.</p><p><strong>Account:</strong> ${to}</p>${meta.ip ? `<p><strong>IP address:</strong> ${meta.ip.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : ''}${meta.userAgent ? `<p><strong>Browser / device:</strong> ${meta.userAgent.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : ''}<p>If this was you, no further action is needed. If you did not make this change, reset your password immediately and contact an administrator.</p>`,
  };
}

/** Email-change confirmation email sent to the NEW address. */
export function buildEmailChangeConfirmationEmail(
  to: string,
  name: string,
  link: string,
): EmailMessage {
  const text = [
    `Hello ${name},`,
    '',
    'A request was made to change the email address on your BM TeamHub',
    'administrator account.',
    '',
    `Confirm your new address here (valid for 24 hours): ${link}`,
    '',
    'Your sign-in email stays unchanged until you confirm the new address.',
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  return {
    to,
    subject: 'Confirm your new BM TeamHub email address',
    text,
    html: `<p>Hello ${name.replace(/&/g, '&amp;').replace(/</g, '&lt;')},</p><p>A request was made to change the email address on your BM TeamHub administrator account.</p><p><a href="${link}">Confirm your new email address</a></p><p>This link is valid for 24 hours. Your sign-in email stays unchanged until you confirm the new address. If you did not request this, you can safely ignore this email.</p>`,
  };
}