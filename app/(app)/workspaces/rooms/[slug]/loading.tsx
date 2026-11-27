export default function RoomLoading() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 md:px-6">
      <div className="space-y-2">
        <div className="h-4 w-24 rounded-md bg-muted motion-safe:animate-pulse" />
        <div className="h-8 w-64 rounded-md bg-muted motion-safe:animate-pulse" />
      </div>
      <div className="panel h-72 motion-safe:animate-pulse" />
    </div>
  );
}
