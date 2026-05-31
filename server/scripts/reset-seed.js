const url = "http://localhost:3000/api/dev/reset-seed";

try {
  const response = await fetch(url, { method: "POST" });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error(data?.error || `Request failed (${response.status})`);
    process.exit(1);
  }

  console.log(`Seed restored: ${data.users} users, ${data.cases} cases.`);
} catch {
  console.error(`Could not connect to API at ${url}`);
  console.error("Make sure the server is running (npm run dev:server).");
  process.exit(1);
}
