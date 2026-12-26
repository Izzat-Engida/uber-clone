// Chapa sends the browser here after checkout. The app checks the payment itself
// once this page is closed, so nothing here affects the ride.
export function GET() {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Return to Ryde</title></head>
<body style="font-family:sans-serif;text-align:center;padding:80px 24px">
<h1>All done here</h1><p>Close this page to go back to the app and see your booking.</p>
</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
