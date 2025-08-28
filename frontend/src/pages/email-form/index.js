"use client";

import { useState } from "react";
import AiButton from '@/components/AiButton';
import AIEmailModal from "@/components/AiEmailModal";

export default function Home() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Email is invalid";
    if (!form.subject.trim()) newErrors.subject = "Subject is required";
    if (!form.message.trim()) newErrors.message = "Message is required";
    return newErrors;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" }); // clear error on change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus("Sending...");

    try {
      const res = await fetch("http://localhost:3001/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setStatus("✅ Email sent!");
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus("❌ Failed to send.");
      }
    } catch (err) {
      setStatus("⚠️ Error sending email.");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 rounded-lg shadow-lg border border-gray-200 bg-white">
      <div className="px-4 py-2 border-b flex items-center justify-between">
        <h2 className="text-gray-700 font-semibold">New Message</h2>
        <button
          type="button"
          onClick={() => setForm({ name: "", email: "", subject: "", message: "" })}
          className="text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      <AIEmailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        setForm={setForm}
      />

      <form onSubmit={handleSubmit} className="p-4 space-y-3">
        <div>
          <input
            type="text"
            name="name"
            placeholder="From"
            value={form.name}
            onChange={handleChange}
            className="w-full border-b border-gray-200 focus:outline-none p-1 text-sm"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <input
            type="email"
            name="email"
            placeholder="To"
            value={form.email}
            onChange={handleChange}
            className="w-full border-b border-gray-200 focus:outline-none p-1 text-sm"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={form.subject}
            onChange={handleChange}
            className="w-full border-b border-gray-200 focus:outline-none p-1 text-sm"
          />
          {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
        </div>

        <div>
          <textarea
            name="message"
            placeholder="Message"
            rows="6"
            value={form.message}
            onChange={handleChange}
            className="w-full resize-none focus:outline-none text-sm"
          />
          {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-full shadow"
          >
            Send
          </button>
          {status && <span className="text-xs text-gray-500">{status}</span>}
          <AiButton onClick={() => setModalOpen(true)} />
        </div>
      </form>
    </div>
  );
}
