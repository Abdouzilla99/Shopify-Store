const axios = require("axios");
const appConfig = require("../config/app.config");

const STORE_2_CONFIG = appConfig.store2;

const buildSkuToVariantMap = async () => {
  const url = `https://${STORE_2_CONFIG.storeDomain}/admin/api/2025-01/products.json?fields=id,title,variants&limit=250`;

  const response = await axios.get(url, {
    headers: {
      "X-Shopify-Access-Token": STORE_2_CONFIG.adminApiAccessToken,
      "Content-Type": "application/json",
    },
  });

  const skuMap = {};
  const products = response.data.products;

  products.forEach((product) => {
    product.variants.forEach((variant) => {
      if (variant.sku) {
        skuMap[variant.sku] = variant.id;
      }
    });
  });

  return skuMap;
};

const forwardToShopifyStore2 = async (req, res) => {
  try {
    const cartItems = req.body;
    const skuToVariantIdMap = await buildSkuToVariantMap();

    const mappedItems = cartItems.map((item) => {
      const store2VariantId = skuToVariantIdMap[item.sku];
      if (!store2VariantId) {
        throw new Error(`No mapping found for SKU ${item.sku}`);
      }

      const store2VariantGlobalId = `gid://shopify/ProductVariant/${store2VariantId}`;
      return {
        merchandiseId: store2VariantGlobalId,
        quantity: item.quantity,
      };
    });

    const graphqlUrl = `https://${STORE_2_CONFIG.storeDomain}/api/${STORE_2_CONFIG.apiVersion}/graphql.json`;
    const mutation = `
      mutation cartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const variables = {
      input: { lines: mappedItems },
    };

    const response = await axios.post(
      graphqlUrl,
      { query: mutation, variables },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token":
            STORE_2_CONFIG.storefrontAccessToken,
        },
      }
    );

    const result = response.data;
    // console.log("Shopify response:", result.data.cartCreate.cart);

    if (
      result.data &&
      result.data.cartCreate &&
      result.data.cartCreate.cart &&
      result.data.cartCreate.cart.checkoutUrl
    ) {
      res.json({ checkoutUrl: result.data.cartCreate.cart.checkoutUrl });
    } else {
      const errors = result.data?.cartCreate?.userErrors || [];
      console.error("Cart creation errors:", errors);
      res.status(400).json({ errors });
    }
  } catch (error) {
    console.error("Cart create error:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  forwardToShopifyStore2,
};
