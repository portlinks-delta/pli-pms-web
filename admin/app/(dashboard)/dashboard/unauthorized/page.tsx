import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="text-center flex flex-col items-center">
      <h1 className="text-2xl">Unauthorized</h1>
      <p>You do not have permission to access this page.</p>
      <Link href="/" className="my-3">
        <Button size="sm">Go Home</Button>
      </Link>
    </div>
  );
}
