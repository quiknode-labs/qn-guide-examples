import { QnErrorState } from "../qn-kit/react";

// Shows the error text as returned, so readers can search it.
const ErrorMessage: React.FC<{ message: string }> = ({ message }) => {
    return (
        <QnErrorState error={message} />
    );
}

export default ErrorMessage;
