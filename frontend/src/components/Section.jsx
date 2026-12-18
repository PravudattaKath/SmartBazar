import { Link } from "react-router-dom";

export default function Section({ title, viewAllTo, children }) {
  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-lg md:text-xl">{title}</h2>
        {viewAllTo && (
          <Link to={viewAllTo} className="text-sm text-teal font-medium hover:underline">
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
