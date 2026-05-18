export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/login-detector",
  jwtSecret: process.env.JWT_SECRET || "fallback_secret_for_dev_only",
  mlServiceUrl: process.env.ML_SERVICE_URL || "http://127.0.0.1:8000",
  smtp: {
    host: process.env.SMTP_HOST || "smtp.mailtrap.io",
    port: parseInt(process.env.SMTP_PORT || "2525", 10),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "security@secguard.io",
  },
};
