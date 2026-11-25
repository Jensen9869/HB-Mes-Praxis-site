import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildEmailChangeConfirmationEmail,
  buildEmailConfirmLink,
  buildInitialPasswordEmail,
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildPasswordResetLink,
  createEmailService,
  getDeliveredEmails,
  resetDeliveredEmails,
} from '../../src/shared/utils/email.js';

describe('EmailService', () => {
  beforeEach(() => {
    resetDeliveredEmails();
  });

  afterEach(() => {
    resetDeliveredEmails();
  });

  it('records deliveries in the in-memory log and does not hit the network in test mode', async () => {
    const email = createEmailService();
    expect(email.isOperational()).toBe(true);

    await email.send({ to: 'a@example.com', subject: 'Hi', text: 'Body' });
    expect(getDeliveredEmails()).toHaveLength(1);
    expect(getDeliveredEmails()[0]).toMatchObject({
      to: 'a@example.com',
      subject: 'Hi',
      text: 'Body',
    });
  });

  it('is not operational when SMTP is unconfigured and not in test mode', () => {
    const email = createEmailService({ configured: false, testMode: false });
    expect(email.isOperational()).toBe(false);
  });

  it('propagates real SMTP delivery failures while recording the attempt', async () => {
    const failing = {
      sendMail: async () => {
        throw new Error('smtp connection refused');
      },
    };
    const email = createEmailService({
      configured: true,
      testMode: false,
      transporter: failing,
    });
    expect(email.isOperational()).toBe(true);

    await expect(
      email.send({ to: 'a@example.com', subject: 'Hi', text: 'Body' }),
    ).rejects.toThrow('smtp connection refused');
    // The failed attempt is still recorded for observability.
    expect(getDeliveredEmails()).toHaveLength(1);
  });

  it('delivers through the injected transporter when configured live', async () => {
    const sent: Array<{ to: string; subject: string }> = [];
    const okTransporter = {
      sendMail: async (opts: { to: string; subject: string }) => {
        sent.push({ to: opts.to, subject: opts.subject });
        return { accepted: [opts.to] };
      },
    };
    const email = createEmailService({
      configured: true,
      testMode: false,
      transporter: okTransporter,
    });

    await email.send({ to: 'b@example.com', subject: 'Delivery', text: 'X' });
    expect(sent).toEqual([{ to: 'b@example.com', subject: 'Delivery' }]);
    expect(getDeliveredEmails()).toHaveLength(1);
  });

  it('skips delivery (offline mode) when SMTP is not configured outside tests', async () => {
    const email = createEmailService({ configured: false, testMode: false });
    await email.send({ to: 'c@example.com', subject: 'Skip', text: 'X' });
    // Offline mode still records the attempt but never throws.
    expect(getDeliveredEmails()).toHaveLength(1);
  });
});

describe('email builders', () => {
  it('builds a password reset link containing the token and email', () => {
    const link = buildPasswordResetLink('tok123', 'admin@example.com');
    expect(link).toContain('/admin/reset-password?');
    expect(link).toContain('token=tok123');
    expect(link).toContain('email=admin%40example.com');
  });

  it('builds an email confirmation link containing the token', () => {
    const link = buildEmailConfirmLink('tok456');
    expect(link).toContain('/admin/confirm-email?');
    expect(link).toContain('token=tok456');
  });

  it('includes the initial password only in the initial-credentials email text', () => {
    const msg = buildInitialPasswordEmail(
      'new@example.com',
      'Jane Doe',
      'supersecret123',
    );
    expect(msg.to).toBe('new@example.com');
    expect(msg.subject).toContain('BM TeamHub administrator account');
    expect(msg.text).toContain('supersecret123');
  });

  it('includes the reset link in the reset email', () => {
    const link = buildPasswordResetLink('tok789', 'x@example.com');
    const msg = buildPasswordResetEmail('x@example.com', 'Sam', link);
    expect(msg.subject).toContain('Reset your BM TeamHub password');
    expect(msg.text).toContain(link);
  });

  it('includes the confirm link in the email-change email', () => {
    const link = buildEmailConfirmLink('tok000');
    const msg = buildEmailChangeConfirmationEmail(
      'new@example.com',
      'Sam',
      link,
    );
    expect(msg.subject).toContain('Confirm your new');
    expect(msg.text).toContain(link);
  });

  it('builds a password-change notification without any password content', () => {
    const msg = buildPasswordChangedEmail(
      'admin@example.com',
      'Sam Doe',
      { ip: '10.0.0.5', userAgent: 'Mozilla/5.0' },
    );
    expect(msg.to).toBe('admin@example.com');
    expect(msg.subject).toContain('password was changed');
    expect(msg.text).toContain('10.0.0.5');
    expect(msg.text).toContain('Mozilla/5.0');
    expect(msg.text).not.toContain('password:');
  });

  it('omits IP and browser details when not provided', () => {
    const msg = buildPasswordChangedEmail('admin@example.com', 'Sam');
    expect(msg.text).not.toContain('IP address:');
    expect(msg.text).not.toContain('Browser / device:');
  });
});