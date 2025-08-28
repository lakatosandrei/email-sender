"use client";

import { useEffect, useState } from "react";

export default function EmailSidebar({ onSelectEmail }) {
  const [emails, setEmails] = useState([]);

  useEffect(() => {
    async function fetchEmails() {
      try {
        const res = await fetch("http://localhost:3001/emails");
        const data = await res.json();
        setEmails(data);
      } catch (err) {
        console.error("Failed to fetch emails:", err);
      }
    }

    fetchEmails();
  }, []);

  return (
    <div className="w-64 border-r border-gray-200 bg-gray-50 h-full p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4">Emails</h2>
      <ul>
        {emails.map((email) => (
          <li
            key={email.id}
            onClick={() => onSelectEmail(email)}
            className="cursor-pointer p-2 rounded hover:bg-gray-200"
          >
            <p className="font-medium">{email.subject}</p>
            <p className="text-sm text-gray-500 truncate">{email.to}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
