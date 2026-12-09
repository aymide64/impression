import { ImpressionLogo } from "@/components/shared/impression-logo";

export default function LoadingPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f5f4f0] px-6">
      <div className="scale-125 sm:scale-150">
        <ImpressionLogo href="/projects" />
      </div>
    </div>
  );
}
