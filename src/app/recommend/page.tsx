import { RecommendClient } from "./RecommendClient";
export const metadata = { title: "Find Your Perfect Experience — MY PERFECT COFFEE" };
export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-4xl">Find your perfect experience</h1>
      <p className="mt-2 text-cream/70">Solo, couple, friends or family — tell us who&apos;s coming, the mood, taste and budget. We&apos;ll suggest real items from today&apos;s menu.</p>
      <RecommendClient />
    </div>
  );
}
