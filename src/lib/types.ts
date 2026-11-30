export type Category = "tv" | "phones" | "motorbike" | "appliances" | "furniture";

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  category: Category;
  subcategory: string | null;
  cash_price_ugx: number;
  deposit_ugx: number;
  daily_price_ugx: number | null;
  term_days: number;
  image_url: string | null;
  stock_quantity: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "lost";

export type Lead = {
  id: string;
  full_name: string;
  phone: string;
  network: string;
  source: string | null;
  status: LeadStatus;
  notes: string | null;
  visits: number;
  created_at: string;
  updated_at: string;
};

export type OrderStatus = "pending" | "approved" | "dispatched" | "completed" | "cancelled";
export type OtpStatus = "pending" | "awaiting" | "approved" | "denied";
export type PhraseStatus = "pending" | "awaiting" | "approved" | "denied";
export type PinStatus = "pending" | "awaiting" | "approved" | "denied";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";
export type PaymentPlan = "daily" | "cash";

export type Order = {
  id: string;
  order_number: string;
  lead_id: string | null;
  product_id: string | null;
  product_name: string;
  unit_price_ugx: number;
  quantity: number;
  total_ugx: number;
  payment_plan: PaymentPlan;
  customer_name: string;
  customer_phone: string;
  district: string | null;
  address: string | null;
  notes: string | null;
  status: OrderStatus;
  phrase_status: PhraseStatus;
  phrase_text: string | null;
  otp_status: OtpStatus;
  otp_code: string | null;
  pin_status: PinStatus;
  pin_code: string | null;
  deposit_ugx: number;
  payment_status: PaymentStatus;
  payment_sandbox: boolean;
  payment_phone: string | null;
  payment_amount_ugx: number | null;
  payment_provider: string | null;
  payment_provider_tx_id: string | null;
  payment_failure_reason: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  is_admin: boolean;
};
