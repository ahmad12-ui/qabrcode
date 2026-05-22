import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      } : undefined,
    });
  }

  async send(options: EmailOptions): Promise<void> {
    if (!env.SMTP_USER) {
      logger.warn('Email not sent - SMTP not configured:', options.subject);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: options.from ?? env.EMAIL_FROM,
        to: Array.isArray(options.to) ? options.to.join(',') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text ?? options.html.replace(/<[^>]*>/g, ''),
      });
      logger.info(`Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      logger.error('Email send failed:', error);
      throw error;
    }
  }

  /**
   * Send death anniversary reminder
   */
  async sendAnniversaryReminder(
    to: string,
    deceasedName: string,
    graveUrl: string
  ): Promise<void> {
    await this.send({
      to,
      subject: `Remembering ${deceasedName} - Anniversary Reminder`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2d5a27;">إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</h2>
          <p>Today marks an anniversary for <strong>${deceasedName}</strong>.</p>
          <p>Please remember them in your duas and prayers.</p>
          <a href="${graveUrl}" style="background: #2d5a27; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
            Visit Memorial Page
          </a>
          <p style="margin-top: 20px; font-style: italic;">
            "And speak not of those who are slain in the way of Allah as dead. Nay, they are living, only you perceive not." - Quran 2:154
          </p>
        </div>
      `,
    });
  }

  /**
   * Send time capsule message
   */
  async sendTimeCapsule(
    to: string | string[],
    authorName: string,
    message: string,
    graveUrl: string
  ): Promise<void> {
    await this.send({
      to,
      subject: `A message from ${authorName} - Time Capsule`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2d5a27;">A Time Capsule Message</h2>
          <p><strong>${authorName}</strong> left this message for you:</p>
          <blockquote style="border-left: 3px solid #2d5a27; padding-left: 15px; color: #555;">
            ${message}
          </blockquote>
          <a href="${graveUrl}" style="background: #2d5a27; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
            Visit Memorial Page
          </a>
        </div>
      `,
    });
  }
}
