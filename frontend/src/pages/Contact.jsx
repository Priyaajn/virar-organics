
import { useState } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  Leaf,
  MessageCircle,
} from "lucide-react";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Contact form backend integration will be added later.
    setSubmitted(true);
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="bg-[#183d2b] px-5 py-16 text-center text-white">
        <Leaf size={36} className="mx-auto mb-4 text-[#d9c68d]" />
        <h1 className="text-4xl font-bold md:text-5xl">Get in Touch</h1>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100">
          Have a question about our products or your order? We'd love to hear
          from you.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Contact Us
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#183d2b]">
              Let's start a conversation.
            </h2>
            <p className="mt-4 leading-7 text-gray-600">
              Our team is here to help with product questions, orders and bulk
              enquiries.
            </p>
          </div>

          <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-[#e9eddf] p-3 text-green-800">
              <Mail size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Email</h3>
              <p className="mt-1 text-sm text-gray-500">
                Contact details will be shared soon.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-[#e9eddf] p-3 text-green-800">
              <Phone size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Phone</h3>
              <p className="mt-1 text-sm text-gray-500">
                Reach out through our contact form.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-[#e9eddf] p-3 text-green-800">
              <MapPin size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Location</h3>
              <p className="mt-1 text-sm text-gray-500">
                Virar Organics
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-9 lg:col-span-3">
          <div className="mb-7 flex items-center gap-3">
            <MessageCircle className="text-green-800" size={25} />
            <h2 className="text-2xl font-bold text-[#183d2b]">
              Send us a message
            </h2>
          </div>

          {submitted && (
            <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">
              Your message has been captured in this form. Backend submission
              will be connected next.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Your Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter your name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Subject
              </label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                placeholder="How can we help?"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Message
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Write your message..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-3.5 font-semibold text-white transition hover:bg-[#183d2b]"
            >
              Send Message <Send size={17} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Contact;
