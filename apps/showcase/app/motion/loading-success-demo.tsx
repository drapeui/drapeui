"use client";

import { Send } from "lucide-react";
import { LoadingSuccess } from "@/components/motion/loading-success";

const wait = () => new Promise((resolve) => setTimeout(resolve, 1400));

/** The gallery needs a pretend action, and functions can't cross from the server page. */
export function LoadingSuccessDemo() {
  return (
    <LoadingSuccess size="lg" action={wait} doneLabel="Sent">
      <Send /> Send invite
    </LoadingSuccess>
  );
}
