import { Resend } from 'resend';
import { handleContact, type SendEmailResult } from '../../../api/contact';
import { getEnv } from '../../../api/_env';
import type { ContactInput } from '../../lib/contact-schema';
import { SITE_URL } from '../../config/site';

export const prerender = false;

async function sendEmail(input: ContactInput): Promise<SendEmailResult> {
  const env = getEnv();
  if (!env) {
    return { ok: false, kind: 'config', message: 'missing_env' };
  }
  try {
    const resend = new Resend(env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      replyTo: input.email,
      subject: `Portfolio contact - ${input.name}`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    });
    if (error) {
      if (
        error.name === 'rate_limit_exceeded' ||
        error.name === 'daily_quota_exceeded'
      ) {
        return { ok: false, kind: 'quota', message: error.name };
      }
      if (error.name === 'validation_error') {
        return { ok: false, kind: 'config', message: error.name };
      }
      return { ok: false, kind: 'other', message: error.name };
    }
    return { ok: true, id: data?.id ?? '' };
  } catch (thrown) {
    return {
      ok: false,
      kind: 'other',
      message: thrown instanceof Error ? thrown.message : 'unknown',
    };
  }
}

export const ALL = async ({
  request,
}: {
  request: Request;
}): Promise<Response> => {
  const env = getEnv();
  const origin = request.headers.get('origin');
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') ?? 'https';
  const requestOrigin = host
    ? `${proto}://${host}`
    : new URL(request.url).origin;
  const siteUrl =
    env?.SITE_URL ?? (origin === requestOrigin ? requestOrigin : SITE_URL);

  return handleContact(request, {
    sendEmail,
    now: () => Date.now(),
    timeoutMs: 10_000,
    env: {
      SITE_URL: siteUrl,
      VERCEL_ENV: process.env.VERCEL_ENV,
      VERCEL_URL: process.env.VERCEL_URL,
    },
    log: (event, fields) => {
      console.log(
        JSON.stringify({ ts: new Date().toISOString(), event, ...fields }),
      );
    },
  });
};
