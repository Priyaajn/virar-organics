
import { useState } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { useShop } from "../context/ShopContext";

function Contact() {
  const { showToast } = useShop();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (sending) return;

    setSending(true);

    showToast(
      "Thank you! Your message has been submitted successfully.",
      "success"
    );

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    setSending(false);
  };

  const contactDetails = [
    {
      icon: Mail,
      title: "Email",
      description: "Email support coming soon.",
    },
    {
      icon: Phone,
      title: "Phone",
      description: "Reach us through our contact form.",
    },
    {
      icon: MapPin,
      title: "Location",
      description: "Virar Organics",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      {/* COMPACT HERO */}
      <section className="border-b border-[#e6e9dc] bg-[#f0f2e8] px-5 py-9 text-center sm:py-11">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#47734b] shadow-sm">
          <Leaf size={25} />
        </div>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#81916f]">
          We are here to help
        </p>

        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244d35] sm:text-4xl">
          Get in Touch
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-600">
          Questions about our products, orders or bulk enquiries?
          We'd love to hear from you.
        </p>
      </section>

      {/* CONTACT CONTENT */}
      <section className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">

          {/* LEFT SIDE */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81916f]">
              Contact Us
            </p>

            <h2 className="mt-2 font-serif text-3xl leading-tight text-[#244d35]">
              Let's start a conversation.
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-gray-600">
              Our team is here to help with product questions,
              orders and bulk enquiries. Send us a message and
              we'll be happy to assist.
            </p>

            {/* CONTACT CARDS */}
            <div className="mt-6 space-y-3">
              {contactDetails.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-2xl border border-[#eeeee6] bg-white p-4 shadow-sm transition hover:border-[#cbd6bf] hover:shadow-md sm:p-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf1e5] text-[#244d35]">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#244d35]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SUPPORT NOTE */}
            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#edf1e7] p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-[#47734b]"
              />

              <div>
                <p className="text-sm font-semibold text-[#244d35]">
                  We're happy to help
                </p>
                <p className="mt-1 text-xs leading-5 text-gray-600">
                  For order assistance, please include your order
                  details in your message.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE FORM */}
          <div className="rounded-2xl border border-[#eaece3] bg-white p-5 shadow-sm sm:p-7 lg:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf1e5] text-[#244d35]">
                <MessageCircle size={21} />
              </div>

              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#244d35]">
                  Send us a message
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Fill in the details below.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Your Name
                </label>

                <input
                  id="contact-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#e5e7df] bg-[#fdfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#78916c] focus:ring-2 focus:ring-[#78916c]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#e5e7df] bg-[#fdfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#78916c] focus:ring-2 focus:ring-[#78916c]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Subject
                </label>

                <input
                  id="contact-subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                  placeholder="How can we help?"
                  className="w-full rounded-xl border border-[#e5e7df] bg-[#fdfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#78916c] focus:ring-2 focus:ring-[#78916c]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Write your message..."
                  className="w-full resize-none rounded-xl border border-[#e5e7df] bg-[#fdfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#78916c] focus:ring-2 focus:ring-[#78916c]/10"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-3.5 text-sm font-semibold text-white transition hover:bg-[#183d2b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Message"}
                <Send size={16} />
              </button>

              <p className="text-center text-[10px] text-gray-400">
                Thank you for connecting with Virar Organics.
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;
