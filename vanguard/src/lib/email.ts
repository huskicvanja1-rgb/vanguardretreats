export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

export interface EmailProvider {
  send(payload: EmailPayload): Promise<void>;
}

export class ConsoleEmailProvider implements EmailProvider {
  async send(payload: EmailPayload) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[ConsoleEmailProvider]", payload);
    }
  }
}

export const emailProvider: EmailProvider = new ConsoleEmailProvider();
