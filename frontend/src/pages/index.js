"use client";

import { useState } from "react";
import EmailSidebar from "@/components/EmailSidebar";

export default function EmailApp() {
  const [selectedEmail, setSelectedEmail] = useState(null);

  return (
    <div className="flex h-screen">
      <EmailSidebar onSelectEmail={setSelectedEmail} />
      <div className="flex-1 p-6">
        {selectedEmail ? (
          <div>
            <h1 className="text-xl font-bold">{selectedEmail.subject}</h1>
            <p className="text-gray-600 mb-4">To: {selectedEmail.to}</p>
            <div className="whitespace-pre-wrap">{selectedEmail.body}</div>
          </div>
        ) : (
          <p>Select an email from the sidebar</p>
        )}
      </div>
    </div>
  );
}
