import '@shopify/ui-extensions/preact';
import {render} from "preact";
import {useEffect} from 'preact/hooks';

// 1. Export the extension
export default async () => {
  render(<Extension />, document.body)
};

async function addItemtoCart(variantId) {
  await shopify.applyCartLinesChange({
          type: "addCartLine",
          merchandiseId: variantId,
          quantity: 1,
        })
        .finally(() => {
          
        });
}

async function removeItemFromCart(lineId) {
  await shopify.applyCartLinesChange({
          type: "removeCartLine",
          id: lineId.id,
          quantity: lineId.quantity,
        })
        .finally(() => {
        });
} 

function Extension() {

  console.log('shopify',shopify);

  // 1. Only act when a customer is logged in
  const customer = shopify?.buyerIdentity?.customer?.value;
  if (!customer) return null;

  // 2. Read the free gift variant ID from merchant settings
  const freeGiftVariantId = "gid://shopify/ProductVariant/47728970137821";

  // 3. Find this customer's free_threshold metafield (set per-customer in Shopify admin)
  const thresholdEntry = shopify.appMetafields.value.find(
    (entry) =>
      entry.target.type === "customer" && entry.metafield.namespace === "custom" && entry.metafield.key === "gift_threshold"
  );
  if (!thresholdEntry) return null;

  console.log('thresholdEntry', thresholdEntry);


  const threshold = parseFloat(thresholdEntry.metafield.value);
  if (isNaN(threshold)) return null;

  console.log('threshold', threshold);

    // 4. Get the cart subtotal (items only, no shipping/tax)
  const subtotal = shopify.cost.subtotalAmount.value.amount;
  console.log(typeof subtotal);
 

  useEffect(() => {
   
  // 5. Check if the free gift line is already in the cart
  const cartLines = shopify.lines.value;
  const freeGiftLine = cartLines.find(
    (line) => line.merchandise.id === freeGiftVariantId
  );
  const shouldHaveGift = subtotal >= threshold;
  const hasGift = Boolean(freeGiftLine);

  if ( shouldHaveGift && !hasGift) {
      addItemtoCart(freeGiftVariantId);
    }
    else  if (!shouldHaveGift && hasGift) {
      removeItemFromCart(freeGiftLine);
    }
  

  }, [  subtotal])
  

  
  return (
    <></>
  );
}