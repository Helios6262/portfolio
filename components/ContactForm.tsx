"use client";

import { useState } from "react";
import { site } from "@/content/site";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "off">("idle");
  const endpoint = site.contact.formEndpoint;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!endpoint) {
      setStatus("off");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(e.currentTarget),
      });
      setStatus(res.ok ? "sent" : "error");
      if (res.ok) e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label className="label" htmlFor="f-first">First name</label>
        <input id="f-first" name="firstName" autoComplete="given-name" />
      </div>
      <div className="field">
        <label className="label" htmlFor="f-last">Last name</label>
        <input id="f-last" name="lastName" autoComplete="family-name" />
      </div>
      <div className="field full">
        <label className="label" htmlFor="f-email">Email</label>
        <input id="f-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field full">
        <label className="label" htmlFor="f-msg">Message</label>
        <textarea id="f-msg" name="message" required />
      </div>
      <div className="full">
        <button className="btn solid wide-btn" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send"}
        </button>
      </div>
      <p className="full form-note" role="status">
        {status === "sent" && "Message sent. Thank you!"}
        {status === "error" && "The message could not be sent. Please email me instead."}
        {status === "off" && "The form is not connected yet."}
      </p>
    </form>
  );
}
