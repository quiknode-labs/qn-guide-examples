export default function UseCaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Width and padding come from QnAppShell in the root layout.
  return <div>{children}</div>;
}
