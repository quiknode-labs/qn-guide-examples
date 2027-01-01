import { QnEmptyState } from "../qn-kit/react";

export default function NotFound() {
  return (
    <QnEmptyState
      title="404: Page not found"
      description="This app has one page: the swap."
      action={<a className="qn-btn qn-btn--secondary qn-btn--size-sm" href="/">Go to the swap</a>}
    />
  );
}
