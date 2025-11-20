require("dotenv").config();

module.exports = {
  app: {
    env: process.env.NODE_ENV,
    port: process.env.PORT || 8000,
    jwtEncrypt: process.env.JWT_ENCRYPT,
  },
  database: {
    mongoUri: process.env.MONGO_URI,
  },
  store2: {
    storeDomain: process.env.STORE_DOMAIN,
    storefrontAccessToken: process.env.STOREFRONT_API_ACCESS_TOKEN,
    adminApiAccessToken: process.env.ADMIN_API_ACCESS_TOKEN,
    apiVersion: "2025-07",
  },
};
