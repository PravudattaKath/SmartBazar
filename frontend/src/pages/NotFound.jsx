import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <h1 className="font-display font-bold text-3xl mb-2">Page not found</h1>
      <p className="text-ink/60 dark:text-paper/60 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="bg-marigold text-ink rounded-card px-5 py-2.5 text-sm font-medium">Back to Home</Link>
    </div>
  );
}
