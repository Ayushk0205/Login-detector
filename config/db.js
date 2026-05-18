export const dbConfig = {
  uri: process.env.MONGODB_URI || "mongodb://localhost:27017/login-detector",
  options: {
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  },
};
