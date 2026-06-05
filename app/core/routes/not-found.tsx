import { NotFound } from "@/core/components/not-found"

export function meta() {
  return [{ title: "404 — Page Not Found" }]
}

export default function NotFoundPage() {
  return <NotFound />
}
