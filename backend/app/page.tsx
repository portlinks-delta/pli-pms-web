import { seedSuperAdmin } from "@/scripts/seed";

const page = async () => {
  await seedSuperAdmin();
  return (
    <section className="bg-background text-foreground min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-5 p-5">
        <h1 className="text-2xl font-bold">Backend API - PLI.WEB</h1>
        <span>Public Routes:</span>
        <ol className="pl-5 list-decimal underline text-sky-500">
          <li>
            <a href="/api/news">/api/news</a>
          </li>
          <li>
            <a href="/api/blog">/api/blog</a>
          </li>
        </ol>
      </div>
    </section>
  );
};

export default page;
