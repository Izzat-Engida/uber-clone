import { ApiError } from "./auth";

const CHAPA = "https://api.chapa.co/v1/transaction";
export const CURRENCY = "ETB";

const headers = () => ({
  Authorization: `Bearer ${process.env.CHAPA_SECRET}`,
  "Content-Type": "application/json",
});

export const startPayment = async (payment: {
  amount: string;
  email: string;
  first_name: string;
  last_name: string;
  tx_ref: string;
  return_url: string;
}): Promise<string> => {
  const response = await fetch(`${CHAPA}/initialize`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ ...payment, currency: CURRENCY }),
  });
  const result = await response.json();
  if (result.status !== "success" || !result.data?.checkout_url) {
    console.error("Chapa could not start payment:", result.message);
    throw new ApiError(502, "Could not start the payment. Please try again.");
  }
  return result.data.checkout_url;
};

/** True only if Chapa says this exact payment was completed in full. */
export const isPaid = async (txRef: string, fare: number): Promise<boolean> => {
  const response = await fetch(`${CHAPA}/verify/${encodeURIComponent(txRef)}`, {
    headers: headers(),
  });
  if (response.status >= 500 || response.status === 401) {
    throw new ApiError(502, "Could not reach Chapa. Please try again.");
  }
  const { status, data } = await response.json();
  return (
    status === "success" &&
    data?.status === "success" &&
    data.tx_ref === txRef &&
    data.currency === CURRENCY &&
    Number(data.amount) >= fare
  );
};
