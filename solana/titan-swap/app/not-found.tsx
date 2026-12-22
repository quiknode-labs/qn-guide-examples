import { QnEmptyState } from "../qn-kit/react";

export default function NotFound() {
  return (
    <QnEmptyState
      title="404: page not found"
      description="This app has one page: the swap."
      action={
        <a className="qn-btn qn-btn--secondary qn-btn--size-sm" href="/">
          Back to the swap
        </a>
      }
    />
  );
}
