import { supabase } from "../lib/supabase";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export async function initiatePayment(items, specialInstructions = "") {
  const loaded = await loadRazorpay();

  if (!loaded) {
    throw new Error("Unable to load Razorpay Checkout");
  }

  const { data: paymentOrder, error: orderError } =
    await supabase.functions.invoke("create-payment-order", {
      body: {
        items: items.map((item) => ({
          id: item.id,
          quantity: item.quantity
        })),
        specialInstructions
      }
    });

  if (orderError || paymentOrder?.error) {
    throw new Error(paymentOrder?.error || orderError?.message);
  }

  return new Promise((resolve, reject) => {
    const razorpay = new window.Razorpay({
      key: paymentOrder.keyId,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      name: "MITEATRA",
      description: "Canteen Food Order",
      order_id: paymentOrder.razorpayOrderId,
      theme: {
        color: "#702632"
      },
      handler: async (response) => {
        try {
          const { data, error } = await supabase.functions.invoke(
            "verify-payment",
            {
              body: response
            }
          );

          if (error || data?.error) {
            reject(new Error(data?.error || error?.message));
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