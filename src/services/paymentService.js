import { supabase } from "../lib/supabase";
import { extractEdgeFunctionError } from "./edgeFunctionError";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(Boolean(window.Razorpay)), {
        once: true
      });
      existingScript.addEventListener(
        "error",
        () => {
          existingScript.remove();
          resolve(false);
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      script.remove();
      resolve(false);
    };

    document.body.appendChild(script);
  });
}

async function getValidAccessToken() {
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Please sign in before proceeding to payment.");
  }

  const expiresAtMs = (session.expires_at ?? 0) * 1000;
  if (expiresAtMs && expiresAtMs - Date.now() < 60_000) {
    const { data: refreshed, error: refreshError } =
      await supabase.auth.refreshSession();
    if (refreshError || !refreshed?.session?.access_token) {
      throw new Error("Your session expired. Please sign in again.");
    }
    return refreshed.session.access_token;
  }

  return session.access_token;
}

export async function initiatePayment(items, specialInstructions = "") {
  if (!items || items.length === 0) {
    throw new Error("Your cart is empty");
  }

  const accessToken = await getValidAccessToken();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  const loaded = await loadRazorpay();

  if (!loaded || !window.Razorpay) {
    throw new Error("Unable to load Razorpay Checkout");
  }

  const { data: paymentOrder, error: orderError } =
    await supabase.functions.invoke("create-payment-order", {
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      body: {
        items: items.map((item) => ({
          id: item.id,
          menu_item_id: item.id,
          quantity: item.quantity
        })),
        specialInstructions
      }
    });

  if (orderError || paymentOrder?.error) {
    throw await extractEdgeFunctionError(
      orderError,
      paymentOrder,
      "Unable to create payment order."
    );
  }

  const razorpayKey =
    paymentOrder?.keyId || paymentOrder?.key_id || paymentOrder?.key;
  const razorpayOrderId =
    paymentOrder?.razorpayOrderId ||
    paymentOrder?.razorpay_order_id ||
    paymentOrder?.orderId ||
    paymentOrder?.order_id;
  const amount = paymentOrder?.amount;
  const currency = paymentOrder?.currency || "INR";

  if (!razorpayKey || !razorpayOrderId || amount == null) {
    throw new Error(
      "Payment order response is missing Razorpay key, order ID, or amount."
    );
  }

  return new Promise((resolve, reject) => {
    const razorpay = new window.Razorpay({
      key: razorpayKey,
      amount,
      currency,
      name: "MITEATRA",
      description: "Canteen Food Order",
      order_id: razorpayOrderId,
      prefill: {
        name: user?.user_metadata?.full_name || "",
        email: user?.email || ""
      },
      config: {
        display: {
          blocks: {
            upi: {
              name: "Pay via UPI / QR",
              instruments: [
                {
                  method: "upi",
                  flows: ["qr", "collect", "intent"]
                }
              ]
            }
          },
          sequence: ["block.upi"],
          preferences: {
            show_default_blocks: true
          }
        }
      },
      theme: {
        color: "#702632"
      },
      handler: async (response) => {
        try {
          const freshToken = await getValidAccessToken();
          const { data, error } = await supabase.functions.invoke(
            "verify-payment",
            {
              headers: {
                Authorization: `Bearer ${freshToken}`
              },
              body: response
            }
          );

          if (error || data?.error) {
            reject(
              await extractEdgeFunctionError(
                error,
                data,
                "Payment verification failed."
              )
            );
            return;
          }

          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      modal: {
        ondismiss: () => reject(new Error("Payment cancelled"))
      }
    });

    razorpay.on("payment.failed", (response) => {
      reject(new Error(response.error?.description || "Payment failed"));
    });

    razorpay.open();
  });
}
