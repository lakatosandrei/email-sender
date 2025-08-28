"use client";

import { useState } from "react";

export default function AIEmailModal({ isOpen, onClose, setForm }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);

    const res = await fetch("http://localhost:3001/generate-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let generated = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      generated += decoder.decode(value);
      const [subject, ...bodyLines] = generated.split("\n");
      setForm((prev) => ({
        ...prev,
        subject: subject || "",
        message: bodyLines.join("\n") || "",
      }));
    }

    setLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-md w-full">
        <h3 className="text-lg font-semibold mb-2">Describe the email</h3>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          className="w-full border p-2 rounded mb-4"
          placeholder="E.g., Meeting request for Tuesday"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
}
