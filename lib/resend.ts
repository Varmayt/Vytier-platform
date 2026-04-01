import { Resend } from "resend";

// Resend email client singleton
export const resend = new Resend(process.env.RESEND_API_KEY);
