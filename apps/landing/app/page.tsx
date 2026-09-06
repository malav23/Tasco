import { LandingPage } from "@/components/landing-page";

export default function Home() {
  return <LandingPage appUrl={process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"} />;
}
