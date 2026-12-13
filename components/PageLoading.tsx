import HouseLoader from "@/components/HouseLoader";

export default function PageLoading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 py-10">
      <HouseLoader />
      <p className="font-medium text-slate">{label}…</p>
    </div>
  );
}
