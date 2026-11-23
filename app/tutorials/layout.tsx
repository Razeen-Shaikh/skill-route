import Sidebar from "@/components/tutorials/Sidebar";

export default function TutorialsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col md:h-full md:flex-row md:overflow-hidden">
      <aside className="max-h-72 overflow-y-auto border-b border-border bg-card p-4 md:max-h-none md:w-80 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r md:p-5">
        <Sidebar />
      </aside>
      <div className="min-h-[60vh] min-w-0 flex-1 overflow-y-auto md:min-h-0">
        {children}
      </div>
    </div>
  );
}
