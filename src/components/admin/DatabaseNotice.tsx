export function DatabaseNotice({ problem }: { problem: "missing" | "failed" }) {
  return (
    <div className="rounded-xl bg-blush p-4 text-sm">
      {problem === "missing" ? (
        <p>No database is connected. Fill in the <b>DB_</b> settings in .env.local, run <b>npm run db:setup</b>, then restart the site.</p>
      ) : (
        <p>Could not read from the database. Check the <b>DB_</b> settings, that remote access is allowed, and that <b>npm run db:setup</b> has been run.</p>
      )}
    </div>
  );
}
