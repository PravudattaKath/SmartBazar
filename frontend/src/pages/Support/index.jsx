const FAQS = [
  { q: "How do I track my order?", a: "Go to Account → My Orders and open any order to see its current status: Pending, Confirmed, Shipped, Out for Delivery, or Delivered." },
  { q: "What is your return policy?", a: "Most items can be returned within 7 days of delivery. Start a return from My Orders → select the order → Request Return." },
  { q: "How long do refunds take?", a: "Refunds are processed to your original payment method within 5-7 business days of the return being received." },
  { q: "What payment methods do you accept?", a: "Cash on Delivery, UPI, Credit/Debit Card, and Net Banking." },
  { q: "I forgot my password. What do I do?", a: "Use the Forgot Password link on the login page, or update it anytime from Account → My Profile." },
];

export default function Support() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display font-bold text-2xl mb-2">Customer Support</h1>
      <p className="text-ink/60 dark:text-paper/60 mb-8">
        Find answers below, or use the chat button in the corner for instant help.
      </p>

      <div className="space-y-4">
        {FAQS.map((f) => (
          <div key={f.q} className="border border-line dark:border-ink-light/40 rounded-card p-4">
            <p className="font-medium text-sm mb-1">{f.q}</p>
            <p className="text-sm text-ink/70 dark:text-paper/70">{f.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 border border-line dark:border-ink-light/40 rounded-card p-5">
        <h2 className="font-medium mb-1">Still need help?</h2>
        <p className="text-sm text-ink/60 dark:text-paper/60">Email us at support@smartbazar.example and we'll get back within 24 hours.</p>
      </div>
    </div>
  );
}
