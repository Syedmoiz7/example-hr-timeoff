import "./globals.css";

export const metadata = {
  title: "ExampleHR Time-Off Portal",
  description: "Take-home assessment",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
