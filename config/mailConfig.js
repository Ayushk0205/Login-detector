import { env } from "./env";

export const mailConfig = {
  host: env.smtp.host,
  port: env.smtp.port,
  auth: {
    user: env.smtp.user,
    pass: env.smtp.pass,
  },
  secure: env.smtp.port === 465, // true for 465, false for other ports
  from: env.smtp.from,
};
